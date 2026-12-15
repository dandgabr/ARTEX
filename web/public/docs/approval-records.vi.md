# Bản ghi phê duyệt

Bản ghi phê duyệt cung cấp một hàng đợi tập trung cho các quyết định có con người tham gia (human-in-the-loop) đang chờ xử lý và một log kiểm toán đầy đủ cho mọi lệnh gọi công cụ được đánh giá bởi quy tắc chặn, mô hình thẩm định dự phòng hoặc cổng mục tiêu.

![Giao diện Bản ghi phê duyệt](/docs/images/{{locale}}/approvals.webp)

[Mở Bản ghi phê duyệt](/system/intercept/approvals "cta") [Mở Quy tắc chặn](/system/intercept "cta")

## Rà soát và quyết định các yêu cầu đang chờ phê duyệt

Khi một agent gọi công cụ bị kiểm soát hoặc yêu cầu truy cập mục tiêu cần xác nhận, hành động sẽ tạm dừng ở trạng thái **Chờ phê duyệt** kèm huy hiệu **Rủi ro** xác định (**Thấp**, **Trung bình** hoặc **Cao**, chấm điểm 0–100).

1. Mở **Hệ thống → Bản ghi phê duyệt** (hoặc biểu ngữ yêu cầu chờ phê duyệt bên trong nhiệm vụ).
2. Lọc theo **Trạng thái** (`Chờ phê duyệt`) để tập trung vào các worker đang bị chặn.
3. Nhấp vào một dòng để mở khung chi tiết và kiểm tra:
   - Liên kết **Nhiệm vụ** hoặc **Cuộc trò chuyện** nguồn gốc.
   - **Lệnh gọi đang rà soát** (`tool_name` và `arguments`).
   - Tên quy tắc khớp hoặc lý do **Quyết định của mô hình**.
4. Nhấn **Cho phép** để worker tiếp tục hoặc **Từ chối** để chặn lệnh gọi và trả thông báo từ chối về cho agent.

> [!TIP]
> Nếu bạn đã cấu hình bot Telegram trong [Thông báo và chat bot](/help?topic=notifications-chat-bridge), các yêu cầu chờ phê duyệt của nhiệm vụ đã chọn cũng sẽ được gửi tới các cuộc trò chuyện được phép kèm nút **Cho phép** và **Chặn** dùng một lần.

## Hiểu các trường kiểm toán

Mỗi bản ghi lưu giữ cách quyết định được đưa ra và diễn biến sau đó:

| Trường | Giá trị | Ý nghĩa |
| --- | --- | --- |
| **Trạng thái** | `Pending approval`, `Allowed`, `Denied`, `Timed out` | Trạng thái cuối cùng hoặc hiện tại của cổng cấp phép. |
| **Quyết định bởi** | `Human`, `Rule`, `Model`, `System`, `Turbo` | Tác nhân đã xử lý yêu cầu (`Turbo` đánh dấu phê duyệt tự động do chế độ Turbo của nhiệm vụ cấp; phê duyệt qua chat từ xa ghi nhận `telegram:<user id>`). |
| **Trạng thái thực thi** | `Not started`, `Not executed`, `Allowed, awaiting execution result`, `Execution succeeded`, `Execution failed` | Lệnh gọi đã được phê duyệt có thực sự chạy và thành công hay không. |

## Kiểm tra ngữ cảnh rà soát của mô hình

Đối với các yêu cầu do mô hình LLM dự phòng thẩm định, mở bảng chi tiết bản ghi và mở rộng **Ngữ cảnh rà soát mô hình** để kiểm toán:

- **Lệnh gọi đang rà soát** — payload JSON chính xác (`tool_name` và `arguments`) đã gửi tới mô hình thẩm định:

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **Bối cảnh** — bản chụp tin nhắn người dùng đính kèm cho lượt rà soát (nếu có), có đánh dấu khi bị cắt ngắn.
- **Liên kết nguồn** — nhấp vào liên kết nhiệm vụ hoặc cuộc trò chuyện trên dòng để nhảy thẳng tới lượt thực thi chính xác trong [Nhiệm vụ](/help?topic=tasks) hoặc [Trò chuyện](/help?topic=chat).

> [!NOTE]
> Nếu yêu cầu phê duyệt hết thời gian chờ trước khi người vận hành phản hồi, ARTEX sẽ áp dụng hành động hết hạn đã cấu hình của quy tắc (`Auto-deny` hoặc `Auto-allow`) và ghi nhận **Timed out** trong log kiểm toán.

## Bước tiếp theo

- Tinh chỉnh lệnh nào cần hỏi phê duyệt trong [Quy tắc chặn](/help?topic=interception-rules).
- Nhận thông báo yêu cầu phê duyệt từ xa qua [Thông báo và chat bot](/help?topic=notifications-chat-bridge).
- Xem cách sandbox và cổng egress tương tác với phê duyệt trong [Sandbox và kiểm soát egress](/help?topic=sandbox-egress).

<!-- en-sha: a3304183 -->
