# Log, đo từ xa và cài đặt hệ thống

Sử dụng **Quản trị → Log** để kiểm tra hoạt động thực thi trực tiếp, **Quản trị → Cài đặt hệ thống** để tinh chỉnh hành vi toàn cục và các biến môi trường để cấu hình đo từ xa ngữ cảnh LLM cùng lưu trữ lưu hồ sơ tác vụ trên S3.

[Mở Log](/system/logs "cta") [Mở Cài đặt hệ thống](/system/settings "cta")

## Log hệ thống

![Giao diện Log hệ thống](/docs/images/{{locale}}/logs.webp)

**Quản trị → Log** phát trực tiếp log backend qua Server-Sent Events (`/api/logs/stream`) và cho phép bạn lật ngược về lịch sử đã lưu (`/api/logs/history`).

- **Lọc (văn bản / thẻ)…** — khớp chuỗi con trong thông điệp log hoặc thẻ phân hệ (ví dụ: `engine`, `planner`, `work#1`, `guard`, `tgbot`).
- **Nút mức độ nghiêm trọng** — chuyển đổi giữa **Tất cả**, `info`, `warn` và `error`.
- **Tạm dừng / Xóa** — đóng băng tự động cuộn khi đang điều tra đột biến, hoặc xóa khung hiển thị cục bộ.
- **Tải log cũ hơn** — nạp các lô log sớm hơn được lưu trước bộ đệm vòng trực tiếp.

> [!TIP]
> Khi chẩn đoán lệnh bị chặn hoặc từ chối egress, hãy lọc theo `guard` hoặc thẻ worker (như `work#1`) để cô lập chính xác quy tắc hay sai lệch phạm vi.

## Cài đặt hệ thống

![Giao diện Cài đặt hệ thống](/docs/images/{{locale}}/settings.webp)

Mở **Quản trị → Cài đặt hệ thống** để điều chỉnh các công tắc thời gian chạy:

| Cài đặt | Mục đích |
| --- | --- |
| **Ghi lưu lượng** | Định tuyến toàn bộ lưu lượng HTTP của agent qua proxy MITM ghi nhận và tiêm các công cụ `traffic_search` / `traffic_get`. Tắt theo mặc định; bắt buộc cho các phát hiện HTTP có thể chứng minh. |
| **Tự động liên kết lưu lượng cho agent** | Cho phép agent báo cáo tự động tìm kiếm và liên kết các trao đổi HTTP đã ghi khi tạo phát hiện (tắt theo mặc định; làm tăng mức tiêu thụ token). |
| **Lưu giữ lưu lượng** | Xóa lưu lượng HTTP đã ghi cũ hơn `N` ngày (`0` giữ vĩnh viễn). Các bản sao bằng chứng đã liên kết vào phát hiện được bảo toàn; nhấn **Dọn ngay** để chạy lập tức. |
| **Mức đồng thời công việc · số lượng worker agent** | Số worker agent chạy đồng thời cho mỗi nhiệm vụ (mặc định `3`). Áp dụng cho các nhiệm vụ mới khởi chạy. |
| **Proxy toàn cục** | Định tuyến lưu lượng mục tiêu qua proxy `http`, `https` hoặc `socks5`. Khi bật ghi lưu lượng, proxy này đóng vai trò thượng nguồn MITM để ngay cả các công cụ bỏ qua `ALL_PROXY` vẫn tuân thủ SOCKS5. |
| **Tiêm ràng buộc vận hành** | Bật/tắt việc tiêm các ràng buộc cho phép/từ chối của nhiệm vụ vào prompt của **planner** và **worker** (cả hai đều bật theo mặc định). |
| **Tìm kiếm web** | Công tắc chính và lựa chọn nhà cung cấp (`DuckDuckGo`, `Brave`, `Tavily`, `Keenable` hoặc `DeepSeek`) kèm egress proxy riêng tùy chọn và nút **Kiểm tra tìm kiếm**. |
| **Hồ sơ độ ồn / DNSLog / Xác minh SSRF** | Kiểm soát mức độ mạnh mẽ khi quét, cài đặt callback OOB Interactsh và các đầu dò xác minh SSRF. |
| **Kịch bản tùy chỉnh · Trình thông dịch Python** | Đường dẫn tường minh tới nhị phân Python hoặc venv cho công cụ kịch bản tùy chỉnh (tự động phát hiện khi để trống). |
| **Tính năng thử nghiệm** | Bật/tắt `noa context compaction` (thay thế bộ nén tích hợp cho các lượt chạy mới). |
| **Phím tắt gửi tin nhắn trò chuyện** | Tùy chọn phím tắt cục bộ trên trình duyệt (lưu trong `localStorage`, không đồng bộ giữa các trình duyệt). |

## Đo từ xa ngữ cảnh LLM

Đo từ xa ngữ cảnh chỉ ghi kích thước theo từng lời gọi (`ARTEX_CONTEXT_TELEMETRY`) được **bật theo mặc định**. Tính năng này ghi lại độ dài byte, số lượng tin nhắn/công cụ và mức tiêu thụ token vào bảng PostgreSQL `llm_context` mà không lưu nội dung prompt hay thân công cụ.

Truy vấn bản tóm tắt tổng hợp (yêu cầu JWT quản trị):

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **Tắt đo từ xa**: đặt `ARTEX_CONTEXT_TELEMETRY=0` (hoặc `false`, `off`, `no`) và khởi động lại ARTEX.
- **Dọn các dòng cũ**:

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **Tách tiền tố bộ đệm worker**: `ARTEX_CACHE_PREFIX` được **bật theo mặc định** để các worker cùng nhiệm vụ dùng chung tiền tố system-prompt tĩnh có thể lưu bộ đệm (`System[0]` trước `DynamicBoundary = 1`). Đặt `ARTEX_CACHE_PREFIX=0` để quay về prompt không tách kiểu cũ.

## Lưu trữ lưu hồ sơ tác vụ (S3)

Lưu hồ sơ tác vụ mặc định dùng ổ đĩa cục bộ. Để chuyển các gói tác vụ lạnh `.tar.zst` sang bucket tương thích S3 mà vẫn giữ các thao tác **Lưu trữ**, **Khôi phục** và **Xóa** trong giao diện, hãy cấu hình các biến môi trường máy chủ sau và khởi động lại ARTEX:

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **Mã hóa**: `ARTEX_ARCHIVE_S3_SSE` hỗ trợ `AES256` (SSE-S3, mặc định) hoặc `aws:kms` (SSE-KMS, kèm ARN đầy đủ tùy chọn trong `ARTEX_ARCHIVE_S3_KMS_KEY_ID`). ARTEX xác minh siêu dữ liệu mã hóa qua `HEAD` và đọc kiểm tra lại toàn bộ SHA-256 trước khi xóa tệp cục bộ.
- **Thông tin xác thực**: Dùng chuỗi xác thực mặc định của AWS SDK (vai trò EC2/ECS, hồ sơ dùng chung) hoặc ghi đè riêng bằng `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY`. ARTEX loại bỏ các biến xác thực lưu trữ khỏi môi trường tiến trình khi khởi động để shell của agent và máy chủ MCP không bao giờ kế thừa chúng.
- **Endpoint dạng đường dẫn (path-style)**: Đặt `ARTEX_ARCHIVE_S3_PATH_STYLE=true` cho MinIO hoặc máy chủ S3 path-style.

Xác minh quyền bucket trực tiếp (tải lên, kiểm tra, tải xuống, xóa) trước khi lưu trữ nhiệm vụ sản xuất:

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> Lưu trữ hồ sơ S3 là kho lạnh cho tác vụ, không phải bản sao lưu toàn bộ cài đặt. Luôn sao lưu PostgreSQL, thư mục `data/` cục bộ (bao gồm nhật ký dọn dẹp `data/archives/tasks/.remote`) và khóa/vai trò mã hóa của bạn.

## Bước tiếp theo

- Kiểm tra chỉ số worker trực tiếp trên [Bảng điều khiển](/help?topic=dashboard).
- Chẩn đoán lỗi thực thi bằng [Khắc phục sự cố](/help?topic=troubleshooting).
- Quản lý tạo phẩm nhiệm vụ và sản phẩm bàn giao trong [Không gian làm việc và báo cáo](/help?topic=workspace-reports).

<!-- en-sha: 6efa5ef8 -->
