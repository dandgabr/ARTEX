# Quy tắc viết lại và tamper hook

> [!NOTE]
> Việc tạo, chỉnh sửa, bật/tắt và xóa quy tắc viết lại cùng tamper hook hiện chỉ được quản lý qua HTTP API quản trị (`/api/traffic/rewrite-rules*` và `/api/traffic/hooks*`). Tamper hook còn yêu cầu bật công tắc máy chủ `ARTEX_TAMPER_HOOKS_ENABLED=1`. Trang [Lưu lượng](/function/traffic) hiển thị huy hiệu **Đã viết lại**, bộ lọc viết lại (**Tất cả** / **Đã viết lại** / **Bản gốc**) và công tắc **Áp dụng quy tắc viết lại khi ghi** trong **Phát lại (Replay)**.

Cả hai cơ chế đều chạy bên trong proxy ghi lưu lượng để biến đổi trực tiếp lưu lượng HTTP ở pha `request` và `response`, fail-open khi gặp lỗi và ghi nhận nguồn gốc biến đổi cấp trường trong bảng SQLite `exchange_rewrites`. Cả hai đều không được mở dưới dạng công cụ cho agent.

## Thứ tự thực thi và nguồn gốc biến đổi

Đối với mỗi trao đổi HTTP đi qua proxy ghi lưu lượng:

1. **Quy tắc viết lại khai báo** chạy trước (`priority ASC, id ASC`) trong pha đang hoạt động.
2. **Tamper hook Go bị ràng buộc** (khi `ARTEX_TAMPER_HOOKS_ENABLED=1`) chạy thứ hai (`priority ASC, id ASC`), nhận thông điệp sau khi đã qua quy tắc.
3. Bảng trao đổi (`exchanges`) luôn bảo toàn yêu cầu **gốc** do client gửi và phản hồi **gốc** do mục tiêu trả về; `traffic_search` chỉ tìm trên giá trị gốc, còn `traffic_get` in `=== REWRITTEN ===` khi có ít nhất một quy tắc hoặc hook được áp dụng.

> [!WARNING]
> Quy tắc và hook chỉ là tiện ích cho người vận hành, không phải biện pháp kiểm soát bảo mật. Bất kỳ lỗi, quá thời gian hay phép biến đổi bị cấm nào sẽ hoàn tác nguyên tử quy tắc hoặc hook đó và chuyển tiếp thông điệp trước đó nguyên vẹn (fail-open).

## Quy tắc viết lại khai báo (`/api/traffic/rewrite-rules`)

### Các endpoint quản trị

Mọi tuyến đều yêu cầu `Authorization: Bearer <admin-token>`. Quy tắc luôn được tạo ở trạng thái **tắt** (`enabled: false`) và lưu ở dạng mã hóa khi nghỉ trong PostgreSQL (`traffic_rewrite_rules`).

| Endpoint | Mục đích |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | Liệt kê quy tắc theo thứ tự thực thi (gồm `load_error` và `last_error` trong bộ nhớ). |
| `POST /api/traffic/rewrite-rules` | Tạo một quy tắc ở trạng thái tắt. |
| `PUT /api/traffic/rewrite-rules/{id}` | Thay thế nguyên tử một quy tắc. |
| `DELETE /api/traffic/rewrite-rules/{id}` | Xóa một quy tắc. |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | Bật hoặc tắt với `{"enabled": true\|false}`. |

### Bộ khớp và hành động

Mọi bộ khớp trên quy tắc đều phải thỏa mãn (bỏ trống bộ khớp = khớp tất cả); biểu thức chính quy dùng RE2 (`≤ 1 KiB`).

- **Bộ khớp (Matchers)**: `methods`, `host` (chính xác hoặc `*.example.com`), `url_regex`, `headers` (`{name, value_regex}`), `body_regex`, và (chỉ ở pha phản hồi) `status` (`404`, `4xx`), `resp_headers`, `resp_body_regex`.
- **Hành động (Actions)**: `set_method`, `set_path_query`, `replace_url` (yêu cầu); `delete_header`, `set_header`, `replace_header`, `set_body`, `replace_body` (cả hai); `set_status` (`200..599` ngoại trừ `204`/`304`, phản hồi).
- **Biến đổi bị cấm**: Scheme, host, port, phương thức `CONNECT` và các header hop-by-hop/đóng khung (`Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Keep-Alive`, `TE`, `Trailer`, `Expect`, `Upgrade`, `Proxy-*`) bị từ chối.
- **Hành động nhạy cảm**: Đánh dấu `"sensitive": true` để ẩn `value` khi đọc qua API (`"value_set": true`) và chỉ lưu HMAC có khóa trong `exchange_rewrites`.
- **Giới hạn**: Tổng `100` quy tắc (`50` đang bật), giá trị/thân tối đa `1 MiB`; các quy tắc chạm vào thân sẽ bỏ qua phản hồi nhị phân, nén, dạng luồng, WebSocket hoặc `≥ 5 MiB` (`StreamLargeBodies`).

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/rewrite-rules \
  -d '{
    "name": "staging auth header",
    "phase": "request",
    "priority": 10,
    "matchers": {"host": "*.staging.example.com", "methods": ["GET", "POST"]},
    "actions": [
      {"type": "set_header", "name": "Authorization", "value": "Bearer secret", "sensitive": true},
      {"type": "replace_url", "regex": "^/v1/", "value": "/v2/"}
    ]
  }'
```

## Tamper hook Go bị ràng buộc (`/api/traffic/hooks`)

Tamper hook chạy một tập con Go xác định (`package hook`) bên trong máy ảo cùng tiến trình và **không dùng Python hay runtime bên ngoài**.

### Kích hoạt và endpoint quản trị

Đặt `ARTEX_TAMPER_HOOKS_ENABLED=1` trong môi trường máy chủ và khởi động lại ARTEX. Khi chưa đặt hoặc đặt false, không có hook nào được nạp vào proxy.

| Endpoint | Mục đích |
| --- | --- |
| `GET /api/traffic/hooks` | Liệt kê hook theo thứ tự thực thi (`version`, `load_error`, `last_error`, `enabled_by_env`). |
| `POST /api/traffic/hooks` | Kiểm tra AST + bộ khớp và tạo một hook ở trạng thái tắt (`version: 1`). |
| `PUT /api/traffic/hooks/{id}` | Kiểm tra và cập nhật hook (tăng `version`, lưu lịch sử phiên bản). |
| `DELETE /api/traffic/hooks/{id}` | Xóa hook cùng các phiên bản đã lưu. |
| `POST /api/traffic/hooks/{id}/toggle` | Bật hoặc tắt với `{"enabled": true\|false}`. |
| `GET /api/traffic/hooks/{id}/versions` | Liệt kê tối đa 20 phiên bản đã lưu (mới nhất trước). |
| `POST /api/traffic/hooks/{id}/rollback` | Khôi phục phiên bản trước đó với `{"version": N}`. |
| `POST /api/traffic/hooks/dry-run` | Chạy thử hook đã lưu (`hook_id`) hoặc mã nội tuyến trên yêu cầu/phản hồi giả lập. |

### Điểm đầu vào và giới hạn tài nguyên

- **Hook yêu cầu**: `func OnRequest(req *Request) error` (`Method`, `Path`, `RawQuery`, `Headers`, `Body` ghi được; `Scheme`, `Host`, `Port` chỉ đọc).
- **Hook phản hồi**: `func OnResponse(req *Request, resp *Response) error` (`req` chỉ đọc; `resp.Status`, `resp.Headers`, `resp.Body` ghi được).
- **Thư viện chuẩn ảo được phép**: `strings`, `bytes`, `encoding/json`, `encoding/base64`, `encoding/hex`, `net/url`, `regexp`, `crypto/sha256`, `crypto/hmac`, `strconv`, `errors`. I/O, mạng, `os`, `time`, `unsafe`, goroutine và `defer` bị từ chối với HTTP 400.
- **Giới hạn**: `25 ms` mỗi hook, `100 ms` cộng dồn mỗi pha, `100,000` bước CPU, `4 MiB` bộ nhớ, `64 KiB` mã nguồn, `1 MiB` thân thông điệp, tổng `50` hook (`20` đang bật).

```go
package hook

import (
	"crypto/hmac"
	"encoding/json"
)

func OnRequest(req *Request) error {
	sig := hmac.SHA256Hex([]byte("staging-key"), req.Body)
	req.SetHeader("X-Signature", sig)
	return nil
}
```

Kiểm thử an toàn hook trước khi bật:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/hooks/dry-run \
  -d '{
    "hook_id": 1,
    "request": {"method": "POST", "url": "https://api.staging.example.com/v1/orders", "body": "{\"id\":42}"}
  }'
```

Để kiểm tra các trao đổi đã viết lại và hành vi phát lại, xem [Lưu lượng, HAR, so sánh danh tính và proxy](/help?topic=traffic-proxy).

<!-- en-sha: 7c410011 -->
