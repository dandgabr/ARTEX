# Thông báo và chat bot

ARTEX tách biệt **thông báo đi ra** (đẩy cảnh báo phát hiện tới chat, email hoặc webhook) với **bot trò chuyện đi vào** (trao đổi với ARTEX và phê duyệt hành động từ Telegram). Bạn có thể dùng độc lập từng tính năng hoặc bật cả hai cùng lúc.

[Mở Thông báo](/system/notify "cta") [Mở Bot trò chuyện](/system/chat-bridge "cta")

## Thông báo đi ra

![Giao diện Thông báo](/docs/images/{{locale}}/notify.webp)

### Cấu hình cài đặt thông báo toàn cục

Mở **Quản trị → Thông báo** và kiểm tra **Cài đặt toàn cục**:

- **URL liên kết ngược (Link-back URL)** — URL gốc công khai của giao diện điều khiển ARTEX (ví dụ: `https://artex.example.com`). Dùng cho các nút "Xem chi tiết" trong thông báo và liên kết trong phản hồi của bot trò chuyện.
- **Khoảng thời gian tổng hợp (phút)** — khung gom nhóm (1–1440) cho các kênh đặt ở chế độ **Tổng hợp (Digest)**.
- **Độ dài tóm tắt (ký tự)** — độ dài tối đa phần tóm tắt phát hiện (`0` tắt cắt ngắn, tối đa `4000`).
- **Số tài sản hiển thị cho mỗi phát hiện** — số tài sản bị ảnh hưởng tối đa hiển thị trong mỗi cảnh báo (`0` liệt kê tất cả, tối đa `50`).

### Thêm kênh thông báo

1. Nhấn **Thêm kênh** trong tab **Kênh**.
2. Nhập **Tên** kênh và chọn loại kênh:
   - **Slack** (Incoming Webhook URL)
   - **Microsoft Teams** (URL webhook luồng Power Automate; không chấp nhận trình kết nối Office 365 cũ)
   - **Telegram** (`Bot Token`, `Chat ID`, tùy chọn `API URL` tự lưu trữ)
   - **Email** (máy chủ SMTP, cổng `587` với STARTTLS hoặc `465` với **Implicit TLS**, thông tin xác thực, `From`, `Recipients` phân tách bằng dấu phẩy)
   - **Generic Webhook** (URL đích, phương thức HTTP, header tùy chỉnh `KEY=VALUE`, mẫu thân Go tùy chọn)
   - **DingTalk**, **Feishu** hoặc **WeCom** (Webhook URL và bí mật ký tùy chọn)
3. Chọn chế độ **Thời gian thực (Realtime)** hoặc **Tổng hợp (Digest)** và cấu hình bộ lọc: mức độ nghiêm trọng tối thiểu (`Thấp`, `Trung bình`, `Cao`, `Nghiêm trọng`), từ khóa bao gồm/loại trừ nhóm lỗ hổng, ID nhiệm vụ, ID tài sản và thông báo thay đổi trạng thái.
4. Lưu lại và nhấn **Kiểm tra** để xác minh việc gửi. Giám sát các lần thử lại và lỗi trong tab **Log gửi**.

Ví dụ mẫu thân **Generic Webhook** (luôn dùng `{{json ...}}` cho trường chuỗi để dấu ngoặc kép trong tiêu đề không làm hỏng JSON):

```json
{
  "title": {{json .Title}},
  "count": {{.Count}},
  "url": {{json .HomeURL}},
  "items": [
    {{- range $i, $it := .Items -}}
    {{- if $i }},{{ end -}}
    {"name": {{json $it.Name}}, "severity": {{json $it.Severity}}, "detail": {{json $it.DetailURL}}}
    {{- end -}}
  ]
}
```

## Bot trò chuyện đi vào (Telegram)

![Giao diện Bot trò chuyện](/docs/images/{{locale}}/chat-bridge.webp)

Bot trò chuyện kết nối qua HTTPS long polling đi ra (`getUpdates`), vì vậy ARTEX **không yêu cầu cổng đi vào nào**.

### Kết nối và cấp phép danh sách cuộc trò chuyện

1. Tạo một bot riêng với `@BotFather` và sao chép token. Không dùng chung token đang được poller hay webhook khác sử dụng.
2. Mở **Quản trị → Bot trò chuyện**, dán **Bot token**, bật **Bật** và nhấn **Lưu**.
3. Nhấn **Kiểm tra kết nối** để xác minh danh tính bot. Thẻ **Trạng thái** chuyển sang **Trực tuyến** khi quá trình polling bắt đầu.
4. Khi **ID cuộc trò chuyện được phép** để trống, bot sẽ không phục vụ cuộc trò chuyện nào. Hãy gửi một tin nhắn bất kỳ cho bot từ chat riêng hoặc nhóm — bot sẽ phản hồi một lần bằng thông báo từ chối kèm ID cuộc trò chuyện đó.
5. Dán các ID cuộc trò chuyện (mỗi dòng một ID; ID nhóm là số âm như `-1001234567890`) vào **ID cuộc trò chuyện được phép**.
6. Với nhóm chat, hãy thêm ID người dùng dạng số của các người vận hành được ủy quyền vào **ID người dùng được phép (nhóm)**. Thành viên nhóm không nằm trong danh sách sẽ nhận thông báo từ chối kèm ID người dùng của họ.
7. Lưu lại. Thay đổi áp dụng ngay lập tức mà không cần khởi động lại ARTEX.

> [!WARNING]
> Mọi thành viên trong nhóm được phép đều có thể đọc toàn bộ tin nhắn bot gửi vào đó (danh sách nhiệm vụ, phát hiện và lời nhắc phê duyệt). Chỉ cấp phép các nhóm mà mọi thành viên đều được ủy quyền xem siêu dữ liệu chiến dịch.

### Lệnh bot và phê duyệt từ xa

| Lệnh | Hành động |
| --- | --- |
| `/tasks` | Liệt kê 10 nhiệm vụ gần nhất (ưu tiên nhiệm vụ đã ghim) kèm trạng thái và số lượng phát hiện. |
| `/task <id>` | Chọn nhiệm vụ đang hoạt động cho cuộc trò chuyện này (bỏ `<id>` để xem lựa chọn hiện tại). |
| `/pause [id]` | Tạm dừng nhiệm vụ đang chọn hoặc theo ID chỉ định. |
| `/resume [id]` | Tiếp tục nhiệm vụ đang chọn hoặc theo ID chỉ định. |
| `/findings [id]` | Hiển thị số lượng phát hiện và 10 phát hiện nghiêm trọng nhất. |
| `/whoami` | Hiển thị ID cuộc trò chuyện hiện tại và ID người dùng của bạn. |
| `/help` | Hiển thị danh sách lệnh. |

Mọi tin nhắn không phải lệnh sẽ chuyển tới **mainagent** của nhiệm vụ đang chọn (cùng cuộc trò chuyện hiển thị trong [Trò chuyện](/help?topic=chat)).

Khi một quy tắc chặn hoặc cổng mục tiêu yêu cầu phê duyệt trên nhiệm vụ đang chọn, bot sẽ gửi các nút **Cho phép** và **Chặn** dùng một lần (hiệu lực 30 phút, bảo vệ bằng nonce SHA-256 dùng một lần) và ghi nhận người phê duyệt là `telegram:<user id>` trong [Bản ghi phê duyệt](/help?topic=approval-records).

> [!NOTE]
> **Gửi trích đoạn văn bản** tắt theo mặc định: phản hồi chỉ gồm câu chữ cố định, tiêu đề, trạng thái, số đếm và liên kết. Chỉ bật khi cuộc trò chuyện được phép nhận câu trả lời đã lọc của agent (bỏ khối mã, che thông tin xác thực phổ biến, giới hạn 1.500 ký tự).

### API cầu nối trò chuyện

Quản trị viên cũng có thể quản lý cầu nối trò chuyện qua HTTP API có xác thực:

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## Bước tiếp theo

- Kiểm toán các phê duyệt từ xa và trên web trong [Bản ghi phê duyệt](/help?topic=approval-records).
- Tương tác trực tiếp với agent trên giao diện web qua [Trò chuyện](/help?topic=chat).
- Kiểm tra các mục log `[tgbot]` trong [Log, đo từ xa và cài đặt hệ thống](/help?topic=logs-settings).

<!-- en-sha: 0d49f1f0 -->
