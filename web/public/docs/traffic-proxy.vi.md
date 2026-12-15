# Lưu lượng, HAR, so sánh danh tính và proxy

Sử dụng **Chức năng → Lưu lượng** để kiểm tra các trao đổi HTTP đã ghi, phát lại yêu cầu, nhập/xuất tệp **HAR 1.2**, so sánh phiên phân quyền bằng `diff_identity` và tùy chọn bật các trình lắng nghe ghi lưu lượng phi-HTTP.

![Danh sách ghi Lưu lượng với bộ lọc, mốc thời gian và khung kiểm tra trao đổi](/docs/images/{{locale}}/traffic.webp)

## Kiểm tra, lọc và phát lại lưu lượng HTTP

Mở [Lưu lượng](/function/traffic "cta") để kiểm tra mọi trao đổi HTTP/HTTPS do proxy ghi MITM thu nhận.

- Lọc theo `host`, `method`, `path`, `status`, truy vấn văn bản tự do (`q`), tìm kiếm nội dung thân (body), kích thước phản hồi (`resp_min` / `resp_max`), trạng thái viết lại (**Tất cả**, **Đã viết lại**, **Bản gốc**) và mốc thời gian ghi theo giờ địa phương (**Ghi từ** / **Ghi đến**).
- Nhấn **Xóa bộ lọc** để đặt lại toàn bộ điều kiện lọc, bao gồm mốc thời gian.
- Chọn bất kỳ dòng nào (`?exchange=` lưu trạng thái khung kiểm tra trong lịch sử trình duyệt) để xem tiêu đề và thân yêu cầu/phản hồi thô, liên kết trao đổi làm bằng chứng trong [Phát hiện](/help?topic=findings), hoặc nhấn **Phát lại (Replay)** để chỉnh sửa và gửi lại yêu cầu qua proxy.

> [!NOTE]
> **Phát lại (Replay)** bỏ qua quy tắc viết lại khi ghi theo mặc định (`apply_rules: false`). Đánh dấu **Áp dụng quy tắc viết lại khi ghi** trong bảng Phát lại nếu bạn muốn các quy tắc đang bật từ [Quy tắc viết lại và tamper hook](/help?topic=traffic-rewrite-tamper) chạy trên yêu cầu phát lại.

## Nhập và xuất HAR 1.2

ARTEX hỗ trợ **HAR 1.2** cả trên trang Lưu lượng (**Nhập HAR** / **Xuất HAR**) lẫn qua admin API.

### Nhập HAR (`POST /api/traffic/import/har`)

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- Giới hạn: thân HTTP thô tối đa **32 MiB** (trả `413` nếu vượt quá), **2.000** mục mỗi tệp HAR (trả `400` nếu vượt quá) và tổng dung lượng thân yêu cầu + phản hồi đã giải mã tối đa **32 MiB** (dừng gọn với `"truncated": true`).
- Nhập lại bản xuất từ ARTEX sẽ bảo toàn `_artexExchangeId` và bỏ qua bản trùng lặp; tệp HAR bên ngoài nhận ID xác định theo nội dung dạng `har-<sha256>`.
- Nhập HAR ghi thẳng vào kho lưu trữ: quy tắc viết lại khi ghi **không bao giờ** áp dụng lên các trao đổi đã nhập (`rewritten: false`).

### Xuất HAR (`GET /api/traffic/export/har`)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- Dùng lại đúng các bộ lọc của danh sách Lưu lượng (`host`, `method`, `path`, `status`, `q`, `body`, `rewritten`, `resp_min`, `resp_max`, `since`, `until` theo định dạng RFC 3339 UTC).
- Giới hạn: **1.000** mục, **20 MiB** tiêu đề + thân thô và ngưỡng chặn JSON **31 MiB** để mọi bản xuất luôn có thể nhập lại trong giới hạn 32 MiB.
- Việc cắt ngắn không bao giờ diễn ra âm thầm: hãy kiểm tra các header `X-ARTEX-HAR-Truncated`, `X-ARTEX-HAR-Truncated-Reason`, `X-ARTEX-HAR-Exported` và `X-ARTEX-HAR-Matched` (cùng các trường `_truncated` trong đối tượng JSON `log`).

## So sánh phiên phân quyền (`diff_identity`)

`diff_identity` là công cụ lưu lượng của agent (gắn sẵn cho worker theo mặc định; cấu hình được trong [Công cụ](/system/tools)) dùng để so sánh hai trao đổi đã ghi bằng các phiên khác nhau nhằm điều tra lỗ hổng IDOR/BOLA và phân quyền cấp chức năng mà không cần gửi lại yêu cầu tới mục tiêu.

1. Ghi một trao đổi chuẩn (baseline) bằng tài khoản sở hữu tài nguyên và một trao đổi đối chiếu bằng tài khoản khác (hoặc chưa xác thực) với cùng phương thức, URL và thân yêu cầu.
2. Tìm cả hai ID trao đổi qua `traffic_search` hoặc giao diện Lưu lượng, sau đó gọi `diff_identity`:

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. Rà soát kết quả có cấu trúc: `request_matches`, `credentials` (`same` | `different` | `not_observed` — giá trị header không bao giờ bị trả về), `body_equal` (không nhạy khoảng trắng/thứ tự khóa cho JSON tới 1 MiB, tự giải mã gzip/deflate/Brotli), tối đa 20 tên trường `changed_json_fields` và `limitations`.

> [!IMPORTANT]
> `diff_identity` không bao giờ tự kết luận lỗ hổng. Thông tin xác thực khác nhau hoặc phản hồi `200 OK` trùng khớp tự chúng không chứng minh truy cập trái phép — hãy kiểm tra đầy đủ trao đổi qua `traffic_get` / giao diện Lưu lượng và liên kết bằng chứng trong [Phát hiện](/help?topic=findings).

## HTTP MITM quản lý qua giao diện so với proxy phi-HTTP tùy chọn

Mọi trình lắng nghe phi-HTTP đều **tắt theo mặc định**, yêu cầu bật bộ ghi lưu lượng, thực thi cùng cổng mục tiêu và bộ kiểm soát egress trước khi kết nối, và lưu bản ghi riêng trong SQLite (`raw_tcp_streams` / `raw_udp_datagrams`) mà không tạo dòng trong bảng HTTP `exchanges`.

| Proxy / Trình lắng nghe | Nơi cấu hình | Mặc định | Giao thức & lưu trữ | Ràng buộc chính |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Giao diện Web (**Lưu lượng** / **Cài đặt hệ thống**) | Bật khi ghi lưu lượng bật | HTTP/HTTPS → SQLite `exchanges` | Proxy mặc định cho agent (`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`). |
| **SOCKS5 TCP (`CONNECT`)** | Biến môi trường: `ARTEX_SOCKS5_ENABLED=1`, `ARTEX_SOCKS5_ADDR` | Tắt (`127.0.0.1:1080`) | Raw TCP → SQLite `raw_tcp_streams` | Chỉ client loopback; hỗ trợ IPv4/tên miền/IPv6; agent không tự chuyển sang SOCKS5. |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | Biến môi trường: `ARTEX_SOCKS5_UDP_ENABLED=1` (+ `ARTEX_SOCKS5_ADDR`) | Tắt (cần bật SOCKS5) | Raw IPv4 UDP → SQLite `raw_udp_datagrams` | Kết nối điều khiển loopback; chỉ IPv4; loại bỏ `FRAG != 0`; kiểm tra cổng mục tiêu theo từng datagram và loại bỏ kiểu fail-closed. |
| **Transparent TCP (Linux)** | Biến môi trường: `ARTEX_TRANSPARENT_TCP_ENABLED=1`, `ARTEX_TRANSPARENT_TCP_ADDR` | Tắt (`127.0.0.1:1081`) | Raw IPv4 TCP (`SO_ORIGINAL_DST`) → SQLite `raw_tcp_streams` | Chỉ Linux IPv4; người vận hành quản lý quy tắc `REDIRECT` của `iptables`/`nftables` và loại trừ UID `artex`; áp dụng quy tắc IP/CIDR (không có tên miền DNS). |

### Ví dụ chuyển hướng Transparent TCP trên Linux (`nftables`)

ARTEX không bao giờ cài đặt hay chỉnh sửa quy tắc tường lửa máy chủ host. Hãy loại trừ UID `artex` để tránh vòng lặp chuyển hướng và dọn sạch bảng khi hoàn tất:

```bash
# Install redirect rule for lab subnet 198.51.100.0/24 (requires root or CAP_NET_ADMIN)
sudo nft -f - <<'NFT'
table ip artex_transparent {
  chain output {
    type nat hook output priority -100; policy accept;
    meta skuid "artex" return
    ip daddr 127.0.0.0/8 return
    ip daddr 198.51.100.0/24 tcp redirect to :1081
  }
}
NFT

# Clean up completely after testing
sudo nft delete table ip artex_transparent
```

<!-- en-sha: 904b9458 -->
