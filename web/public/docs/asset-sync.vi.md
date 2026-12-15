# Đồng bộ tài sản

Nhập tài sản từ bản kê khai bên ngoài vào chiến dịch qua MCP, để agent bắt đầu từ những gì đã biết.

## Nguồn dữ liệu

- **MCP URL** — endpoint bản kê khai bên ngoài mà ARTEX lấy dữ liệu.
- **Khóa API** — gửi dưới dạng `X-API-Key`. Trường chỉ ghi: để trống để giữ giá trị đã lưu.

Kiểm tra kết nối bằng nút làm mới; thẻ trạng thái cho biết nguồn có truy cập được không.

## Đồng bộ cái gì

Chọn các loại tài sản và trường mà việc đồng bộ nhập (tên miền gốc, tên miền con, IP, dịch vụ, endpoint). Chỉ các chiều được chọn được nhập; mọi thứ khác giữ nguyên.

## Chạy đồng bộ

1. Chọn dữ liệu cần nhập.
2. Bấm **Sync selected**.
3. Kiểm tra số lượng đã nhập — tài sản đã đồng bộ gia nhập bản kê khai chiến dịch và sau đó được coi như đã phát hiện: có thể kiểm tra lại, gắn với phát hiện và tính vào độ phủ.

Việc đồng bộ cố ý là thủ công và rõ ràng: chạy khi bản kê khai bên ngoài thực sự thay đổi, để đồ thị thăm dò không bao giờ trộn trạng thái bên ngoài cũ với phát hiện trực tiếp.

> **Phạm vi quan trọng.** Tài sản đã đồng bộ kế thừa quy tắc phạm vi của chiến dịch: chỉ agent trong phạm vi được phê duyệt mới chạm tới được, giống như các tài sản phát hiện.

<!-- en-sha: 56c6cb94 -->
