# Công cụ và Ghidra

Quản lý các công cụ bảo mật tích hợp và tùy chỉnh trong **Hệ thống → Công cụ**, hiểu cách trích xuất mục tiêu từ kịch bản hoạt động trong chế độ sandbox Docker và bật sidecar Ghidra tùy chọn cho phân tích tĩnh tệp nhị phân.

![Quản lý Công cụ](/docs/images/{{locale}}/tools.webp)

[Mở Công cụ](/system/tools "cta")

## Công cụ hệ thống và công cụ tùy chỉnh

**Hệ thống → Công cụ** chia công cụ thành hai nhóm:

- **Công cụ tích hợp** — Các công cụ cốt lõi của ARTEX (Bash, thao tác tệp, HTTP, báo cáo phát hiện, `ghidra_*`, v.v.). Bạn có thể tùy chỉnh mô tả, giá trị tham số mặc định và liên kết theo từng agent.
- **Công cụ tùy chỉnh** — Nhấn **Tạo công cụ tùy chỉnh** để định nghĩa các trình xử lý `command`, `script` hoặc `http` tái sử dụng và gắn cho các agent cụ thể.

> [!NOTE]
> Ở chế độ `ARTEX_SANDBOX=required`, Bash và các công cụ tùy chỉnh loại `command`/`script` chạy bên trong Docker worker của từng nhiệm vụ, sử dụng các gói đã cài trong `Dockerfile.worker` (Bash, curl, tiện ích DNS, Git, jq, lớp shim Nmap, Python). Công cụ tùy chỉnh loại `http` chạy trên panel với cơ chế thực thi phạm vi nhiệm vụ.

## Trích xuất mục tiêu kịch bản trong chế độ sandbox Docker

Ở chế độ `ARTEX_SANDBOX=required`, Bash và các trình xử lý tùy chỉnh `command`/`script` đã kết xuất chạy phía sau egress proxy bắt buộc theo từng nhiệm vụ:

- **Cài đặt mặc định (có quy tắc chặn mặc định đang bật)** — ARTEX giữ nguyên bước quét trích xuất mục tiêu truyền thống trên thân Bash và kịch bản vì bốn quy tắc chặn toàn cục mặc định đang bật. Không khuyến nghị tắt quy tắc chặn toàn cục chỉ để bỏ qua bước quét này.
- **Nhiệm vụ không có quy tắc chặn toàn cục/nhiệm vụ hoặc quy tắc cho phép nhiệm vụ nào đang bật** — In một URL, heredoc hoặc IP trong thân Bash/kịch bản sẽ không còn kích hoạt lời nhắc phê duyệt cổng mục tiêu lúc quét; các kết nối mạng thực tế vẫn do egress proxy theo nhiệm vụ thực thi đối chiếu phạm vi đã phê duyệt.
- **Luôn qua cổng kiểm soát** — Công cụ HTTP gốc, trình xử lý `http` tùy chỉnh, bước quét tham số tiền kiểm, công cụ từ xa không quản lý, kiểm thử lại phát hiện và chế độ `ARTEX_SANDBOX=off` luôn giữ cổng mục tiêu truyền thống.

## Phân tích tĩnh tệp nhị phân bằng Ghidra

ARTEX có thể phân tích tệp nhị phân gốc (ELF, PE, Mach-O, `.so`/`.dll`) thông qua sidecar `ghidra-headless-rest` tự lưu trữ tùy chọn. Quá trình phân tích hoàn toàn tĩnh — sidecar không bao giờ thực thi tệp nhị phân tải lên. Nếu không có sidecar này, ARTEX vẫn chạy bình thường và các công cụ `ghidra_*` sẽ trả về `"Ghidra is not configured"`.

### Bật sidecar Ghidra

Khởi động ARTEX kèm lớp cấu hình phủ (overlay) Ghidra đi kèm:

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

Sidecar chỉ lắng nghe trên mạng Docker nội bộ `ghidra-internal` (`http://ghidra:9090`), **không công bố cổng ra máy chủ host** và **không có egress ra Internet** (`internal: true`). Container chạy chỉ đọc với `cap_drop: [ALL]`, `no-new-privileges:true`, `mem_limit: 4g`, `cpus: 2.0` và `MAX_CONCURRENT_ANALYSES: 1` (tải lên tối đa 512 MiB).

Nếu muốn trỏ ARTEX tới một sidecar bên ngoài đặt sau reverse proxy có xác thực, hãy đặt các biến sau trong `.env`:

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> Image đi kèm `biniamfd/ghidra-headless-rest` chỉ phát hành cho `linux/amd64` (giả lập trên arm64 vẫn chạy được nhưng chậm hơn nhiều) và không có cơ chế xác thực tích hợp. Tuyệt đối không công bố trực tiếp cổng của nó ra máy chủ host; hãy dùng proxy có xác thực và `ARTEX_GHIDRA_API_KEY` khi triển khai từ xa. Xóa volume `ghidra-data` khi kết thúc chiến dịch.

### Các công cụ Ghidra tích hợp

Cả bảy công cụ đều tích hợp sẵn trong worker (không cần máy chủ MCP) và cắt gọn đầu ra đọc ở mức 96 KB kèm ghi chú cắt ngắn rõ ràng:

| Công cụ | Mục đích |
| --- | --- |
| `ghidra_status` | Kiểm tra tình trạng, phiên bản và khả năng của sidecar trước khi dùng lần đầu |
| `ghidra_analyze` | Tải tệp nhị phân từ thư mục chạy giới hạn của worker và khởi chạy `analyzeHeadless` |
| `ghidra_job` | Theo dõi trạng thái tác vụ (`queued`, `running`, `done`, `failed`, `cancelled`, `interrupted`) |
| `ghidra_attack_surface` | Xếp hạng hàm theo điểm rủi ro xác định (`band`, `category`, `min_score`) |
| `ghidra_functions` | Liệt kê và lọc hàm theo tên, tên hiển thị hoặc địa chỉ |
| `ghidra_decompile` | Trả về mã giả dạng C cho địa chỉ đầu vào của một hàm |
| `ghidra_strings` | Trích xuất các chuỗi in được vượt quá độ dài tối thiểu |

Điểm bề mặt tấn công chỉ là gợi ý ưu tiên rà soát, không phải bằng chứng — hãy luôn xác minh phát hiện trong `ghidra_decompile` và trích dẫn `job_id` cùng địa chỉ hàm. Xem [Thực thi công cụ và ghi LLM](/help?topic=tool-execution-llm-records) để kiểm toán các lượt chạy công cụ.

## Danh mục chữ ký VEDAS ngoại tuyến (CLI)

Nếu bạn duy trì một kho chữ ký VEDAS cục bộ đã qua rà soát (mẫu Nuclei và quy tắc Suricata), ARTEX cung cấp CLI vận hành chạy một lần để xác minh manifest SHA-256 và duyệt siêu dữ liệu ngoại tuyến mà không cần khởi động máy chủ hay gắn danh mục vào worker:

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

Vì worker chỉ nhận không gian làm việc của nhiệm vụ và không có bản ghi phê duyệt theo từng mẫu, danh mục này ở chế độ chỉ đọc và không có thao tác nhập hay tự động kích hoạt. Xem `docs/vedas-catalog.md` trong kho mã nguồn để biết các bước chuẩn bị bản chụp và xác minh manifest.

<!-- en-sha: f45ebbb2 -->
