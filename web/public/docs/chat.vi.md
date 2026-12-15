# Trò chuyện

Sử dụng **Trò chuyện** (**Tổng quan → Trò chuyện**) để trao đổi trực tiếp với các agent ARTEX, điều hướng quá trình điều tra tương tác, đính kèm tệp và đặt câu hỏi phụ mà không làm gián đoạn lượt chạy trực tiếp.

![Giao diện Trò chuyện ARTEX](/docs/images/{{locale}}/chat.webp)

[Mở Trò chuyện](/chat "cta")

## Bắt đầu và tổ chức cuộc trò chuyện

1. Mở **Tổng quan → Trò chuyện** và chọn một agent (hoặc chọn một cuộc trò chuyện được nhóm theo agent ở thanh bên trái).
2. Nhập chỉ dẫn và gửi để bắt đầu lượt phát trực tiếp (streaming); huy hiệu hoạt động trực tiếp cho biết agent đang xử lý.
3. **Ghim** các luồng quan trọng để giữ chúng ở đầu thanh bên, hoặc thu gọn các nhóm agent bạn không dùng đến.
4. Đính kèm tệp tham chiếu (như đặc tả OpenAPI, ghi chú phạm vi hoặc log đã làm sạch) bằng nút kẹp giấy trước khi gửi.

> [!NOTE]
> Trò chuyện sẽ ghi nhớ cuộc trò chuyện mở gần nhất khi bạn chuyển sang trang khác và quay lại `/chat`.

## Điều hướng agent bằng đề cập và phê duyệt

- Gõ `@` trong khung soạn thảo để tham chiếu các thực thể hoặc mục ngữ cảnh cụ thể được menu đề cập hỗ trợ.
- Khi một lệnh gọi công cụ tương tác kích hoạt chính sách chặn, lời nhắc phê duyệt nội tuyến sẽ xuất hiện ngay trong cuộc trò chuyện để bạn **Phê duyệt** hoặc từ chối mà không rời khỏi luồng.
- Dùng nút dừng để ngắt lượt đang phát trực tiếp nếu agent đi sai hướng, sau đó gửi chỉ dẫn điều chỉnh.

## Đặt câu hỏi phụ với `/btw`

Khi một agent đang giữa lượt chạy và bạn muốn làm rõ điều gì đó mà không làm lệch hướng hay hủy lượt chạy chính, hãy dùng **Câu hỏi phụ**:

```text
/btw Which endpoints have you tested so far, and did any return 403?
```

1. Bắt đầu tin nhắn bằng tiền tố `/btw ` (hoặc nhấn nút **Câu hỏi phụ**).
2. Xem câu trả lời trong bảng **Câu hỏi phụ** trong khi agent chính vẫn tiếp tục lượt chạy không bị gián đoạn.

> [!TIP]
> Dùng `/btw` để kiểm tra tiến độ, xác minh giả định hoặc chuẩn bị prompt tiếp theo trong khi một đợt quét dài hoặc chuỗi công cụ nhiều bước đang chạy.

## Khi nào dùng Trò chuyện so với Nhiệm vụ

- Dùng **Trò chuyện** cho phân tích đột xuất, xác minh đơn bước, tinh chỉnh prompt hoặc điều hướng tương tác một agent chuyên biệt.
- Dùng **Chiến dịch → Nhiệm vụ** ([Mở Nhiệm vụ](/function/tasks "cta")) cho các đợt kiểm thử đầy đủ có phạm vi rõ ràng cần planner phân rã công việc, nhiều worker chạy song song, đồ thị bao phủ bền vững và xuất báo cáo chính thức.

## Hướng dẫn liên quan

- [Agent và Dreamer](/help?topic=agents-dreamer) — tùy chỉnh vai trò agent và liên kết mô hình.
- [Nhiệm vụ](/help?topic=tasks) — chạy các đợt kiểm thử có cấu trúc và phạm vi.
- [Thông báo và chat bot](/help?topic=notifications-chat-bridge) — kết nối phê duyệt và cập nhật tới Slack, Telegram hoặc Discord.

<!-- en-sha: e10bc1d9 -->
