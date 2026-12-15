# Sandbox và kiểm soát egress

ARTEX cô lập quá trình thực thi nhiệm vụ khỏi mặt phẳng điều khiển đặc quyền bằng các worker Docker riêng theo nhiệm vụ, egress proxy theo phạm vi có ghim DNS (DNS pinning), và tách biệt nghiêm ngặt giữa phạm vi do người vận hành phê duyệt với vùng bao phủ do agent tự phát hiện.

[Mở Quy tắc chặn](/system/intercept "cta")

## Kiến trúc và ranh giới tin cậy

Với `ARTEX_SANDBOX=required` (mặc định), ARTEX tách trách nhiệm qua bốn thành phần:

```text
artex (panel: API, UI, DB, LLM keys, no docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (internal runner-net)
   ▼
artex-runner (:8789, sole holder of /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, read-only rootfs, /workspace:rw only)
   │      │  per-task internal:true network (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (and capture-net when traffic capture is on)
          ▼
       approved target  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **Panel (`artex`)** — Chạy API, giao diện, bộ lập lịch, vòng lặp LLM và các công cụ chỉ thao tác DB. Thành phần này không bao giờ gắn `/var/run/docker.sock` và từ chối quay về thực thi cục bộ khi `artex-runner` không khả dụng.
2. **Runner (`artex-runner`)** — Dịch vụ duy nhất gắn socket Docker/Podman, xác thực trên mọi endpoint bằng `ARTEX_RUNNER_TOKEN`. Runner tạo và dọn dẹp một worker và một egress proxy cho mỗi nhiệm vụ.
3. **Worker (`artex-worker-<id>`)** — Chạy với `10001:10001`, `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--pids-limit 512`, `--cpus 2`, mặc định `--memory 2g` (cấu hình được qua `ARTEX_WORKER_MEMORY_MIB` từ `512` đến `32768`), `tmpfs` có giới hạn tại `/tmp` và `/home/exec`, và chỉ gắn duy nhất `/app/data/tasks/<id>:/workspace:rw`. Container này **chỉ** kết nối vào mạng nội bộ `artex-task-<id>` (không có tuyến mặc định).
4. **Egress proxy (`artex-egress-<id>`)** — Làm trung gian cho mọi kết nối HTTP/HTTPS CONNECT (`:3128`) và SOCKS5 (`:1080`) của worker, tự phân giải DNS có ghim địa chỉ (loại bỏ cửa sổ tấn công DNS rebinding), và ghi log JSONL chống giả mạo vào `/app/data/egress-audit/<id>/egress.jsonl` mà worker không thể đọc hay sửa.

> [!IMPORTANT]
> Cơ chế cô lập áp dụng **theo nhiệm vụ**, không phải theo worker logic hay từng lệnh. Các lệnh Bash chạy đồng thời trong cùng một nhiệm vụ dùng chung một container và `/workspace`. Khi lệnh quá thời gian hoặc luồng bị ngắt, container worker sẽ bị gỡ (chấm dứt mọi lệnh đồng thời và tiến trình con tách rời trong nhiệm vụ đó) trong khi vẫn bảo toàn `/workspace` cho worker được tạo lại.

## Egress từ chối mặc định và danh sách cấm tuyệt đối

Một nhiệm vụ chưa có phạm vi do người vận hành phê duyệt sẽ có quyền truy cập mạng đi ra bằng **không**. Egress proxy đánh giá quy tắc theo thứ tự:

1. **Danh sách cấm vô điều kiện (`ARTEX_NEVER_CIDRS`)** — Không phạm vi nào có thể mở loopback, địa chỉ không xác định, link-local (`169.254.0.0/16`, `fe80::/10`), endpoint siêu dữ liệu đám mây (`169.254.169.254`, `168.63.129.16`, `100.100.100.200`, `fd00:ec2::254`, `fd20:ce::254`), dải overlay quản trị (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`), cổng cầu Docker hoặc các mạng con `egress-net`, `capture-net` và mạng con nhiệm vụ (bao gồm cả dạng ánh xạ/NAT64).
2. **Quy tắc từ chối tường minh** — Chặn tài sản toàn cục và quy tắc cấp nhiệm vụ `action=block` (`exact_domain`, `domain_suffix`, `fuzzy_domain`, `exact_ip`, `cidr`) được kiểm tra **trước** danh sách cho phép và đối chiếu cả IP đã phân giải. Quy tắc sai cú pháp sẽ fail-closed.
3. **Danh sách cho phép (Allowlist)** — Hậu tố tên miền và CIDR tường minh đã được người vận hành phê duyệt. Các dải RFC1918 riêng và IPv6 không công khai vẫn bị từ chối trừ khi được người vận hành cấp phép CIDR tường minh.

### Ngăn ngừa trôi phạm vi (`approved_by_operator`)

Chỉ các thao tác do người vận hành kiểm soát mới đặt `approved_by_operator = true` và cấp quyền egress cho worker:

| Nguồn | Cấp quyền egress cho worker? |
| --- | --- |
| Công ty do người vận hành chọn khi tạo nhiệm vụ, giao diện/API Phạm vi nhiệm vụ (`POST /api/tasks/{id}/scope`), đổi mục tiêu bởi người vận hành hoặc quy tắc cho phép nhiệm vụ | **Có** |
| Phạm vi do agent thêm (`add_task_scope`) hoặc tài sản tự phát hiện (`insert_assets`) | **Không** (chỉ ghi nhận độ bao phủ) |
| Phê duyệt lời nhắc cổng mục tiêu (thủ công hoặc qua chế độ Turbo) | **Không** (chỉ mở khóa cổng gọi công cụ) |

> [!WARNING]
> Phê duyệt một yêu cầu cổng mục tiêu đang chờ trong [Bản ghi phê duyệt](/help?topic=approval-records) chỉ mở khóa cổng gọi công cụ. Để worker có thể kết nối tới một host mới, hãy thêm và phê duyệt host đó trong **Phạm vi nhiệm vụ** trên trang nhiệm vụ. Mọi phản hồi từ chối `HTTP 403` từ proxy đều nêu rõ điều này.

## Công cụ trên panel, ghi lưu lượng và Nmap

- **`WebFetch` phía panel, HTTP gốc và trình duyệt dùng chung** — Các công cụ này chạy bên ngoài container worker và thực thi cùng `EgressPolicy` của nhiệm vụ trên mọi URL, bước chuyển hướng và kết nối đã ghim. Khi bật ghi lưu lượng, `WebFetch` và các lệnh HTTP qua proxy ghi đều ghim kết nối thượng nguồn ngược lại chính sách nhiệm vụ để DNS rebinding không thể vượt qua.
- **Ghi lưu lượng của worker** — Khi `traffic_capture` bật, `artex-egress-<id>` nối tiếp các yêu cầu HTTP(S) được phép qua proxy ghi của panel (`artex:8788` trên `capture-net`) bằng token ghi theo phiên khởi động, rồi proxy ghi trả phần kết nối thượng nguồn về nhánh trực tiếp của egress proxy (`:3129`). Nếu proxy ghi không thể kết nối, yêu cầu sẽ thất bại với `502` thay vì bỏ qua ghi nhận. Lưu lượng SOCKS5 được proxy thực thi nhưng không được ghi lại.
- **Lớp shim Nmap** — Vì worker không có tuyến mặc định, `/usr/local/bin/nmap` là một lớp shim TCP-connect đi qua SOCKS5 của `artex-egress-<id>`. Các chế độ Raw SYN, UDP, ICMP, `-sV`, `-sC` và `-O` bị từ chối; các cổng không mở sẽ báo `inconclusive` vì không thể phân biệt giữa việc proxy từ chối và cổng đóng.
- **Kiểm thử lại phát hiện** — Mỗi lượt kiểm thử lại nhận một worker, proxy và không gian làm việc tạm thời (`tasks/retest-<conversation-id>`) kế thừa phạm vi đã phê duyệt hiện tại của nhiệm vụ nguồn, và tự dọn sạch container khi hoàn tất.

## Kiểm tra egress đang thực thi và các ranh giới đã biết

Mở tab **Tổng quan** của nhiệm vụ và xem thẻ **Egress của nhiệm vụ** (lấy dữ liệu từ `GET /api/tasks/{id}/egress`) để kiểm tra chế độ sandbox đang bật, chính xác danh sách `domains` và `cidrs` được giao cho `artex-egress-<id>`, cùng các mục gần đây trong `egress.jsonl`.

Lưu ý các ranh giới kiến trúc sau khi kiểm toán một chiến dịch:

- **Đường hầm mờ so với lập chỉ mục URL** — `egress.jsonl` ghi siêu dữ liệu kết nối (`task`, `time`, `host`, `port`, IP đã phân giải, giao thức, quyết định, số byte). Các mục CONNECT và SOCKS5 không lập chỉ mục URL đầy đủ; hãy bật [Ghi lưu lượng](/help?topic=traffic-proxy) khi bạn cần đầy đủ bằng chứng yêu cầu/phản hồi HTTP.
- **Bước nhảy từ xa thứ cấp** — Cả Docker lẫn egress proxy đều không kiểm soát mạng đi ra của chính mục tiêu từ xa (ví dụ, nếu mục tiêu được phép A thực hiện yêu cầu SSRF tới B).
- **Chế độ suy giảm (`ARTEX_SANDBOX=off`)** — Chỉ bật chủ động cho phát triển cục bộ. Hệ thống sẽ ghi biểu ngữ cảnh báo khi khởi động và gắn dấu `sandbox=off` vào log sự kiện nhiệm vụ. Tuyệt đối không sử dụng trong môi trường dùng chung hoặc không tin cậy.

Xem [Nhiệm vụ](/help?topic=tasks) và [Chặn tài sản](/help?topic=asset-interception) để cấu hình phạm vi và danh sách chặn.

<!-- en-sha: 45b1d677 -->
