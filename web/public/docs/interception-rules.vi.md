# Quy tắc chặn

Quy tắc chặn đánh giá các lệnh gọi công cụ trước khi thực thi để bạn có thể tự động **cho phép**, **chặn** hoặc **hỏi** phê duyệt của con người đối với các lệnh có tác động cao. Các lệnh gọi không khớp nằm trong phạm vi chặn có thể tùy chọn chuyển sang mô hình LLM thẩm định dự phòng.

![Giao diện Quy tắc chặn](/docs/images/{{locale}}/intercept.webp)

[Mở Quy tắc chặn](/system/intercept "cta") [Mở Bản ghi phê duyệt](/system/intercept/approvals "cta")

## Cấu hình phạm vi chặn

Quy tắc và cơ chế dự phòng bằng mô hình **chỉ** áp dụng cho các công cụ được bật trên thanh **Phạm vi chặn** ở đầu trang **Hệ thống → Quy tắc chặn**. Mọi công cụ nằm ngoài danh sách này sẽ chạy không qua kiểm tra chặn.

1. Nhấn **Điều chỉnh phạm vi** trên biểu ngữ phía trên.
2. Chọn các công cụ cần kiểm tra trong bốn nhóm:
   - **Thực thi**: `Bash`, `WebFetch`, `web_search`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`
   - **Ghi/Chỉnh sửa**: `Write`, `Edit`, `MultiEdit`
   - **Công cụ hệ thống** và **Công cụ tùy chỉnh** đã đăng ký trong ARTEX
3. Lưu phạm vi. Thay đổi có hiệu lực ngay lập tức.

> [!WARNING]
> Khi **Phạm vi chặn** không bật công cụ nào, cả quy tắc chặn lẫn cơ chế thẩm định mô hình dự phòng đều không chạy. Hãy bật tối thiểu `Bash` để quản trị lệnh shell.

## Tạo quy tắc chặn

Các quy tắc được đánh giá theo thứ tự **từ số độ ưu tiên cao nhất đến thấp nhất**; quy tắc khớp đầu tiên sẽ thắng và các quy tắc còn lại được bỏ qua.

1. Mở tab **Quy tắc chặn** và nhấn **Tạo quy tắc**.
2. Nhập **Tên** mô tả rõ ràng và **Độ ưu tiên** dạng số (ví dụ: `100` cho chặn cứng, `50` cho cổng phê duyệt, `10` cho cho phép rõ ràng).
3. Chọn **Mục tiêu khớp**:
   - **Tên công cụ (`tool_name`)** — khớp định danh công cụ (như `Bash` hoặc `Write`).
   - **Nội dung đầu vào (`tool_input` JSON)** — khớp các tham số công cụ đã tuần tự hóa.
4. Chọn **Kiểu khớp** và nhập **Mẫu**:
   - **Chứa chuỗi** — khớp chuỗi con phân biệt chữ hoa/thường (ví dụ: `rm -rf`).
   - **Biểu thức chính quy** — cú pháp regex Go RE2 (các cờ nội tuyến như `(?i)` được máy chủ kiểm tra hợp lệ).
   - **Tiền tố argv (chỉ Bash)** — mảng JSON gồm 1 đến 8 token lệnh khớp chương trình và lệnh con mà không ràng buộc cờ.
5. Thiết lập **Chính sách chặn**:
   - **Cho phép** — thực thi ngay và bỏ qua các quy tắc ưu tiên thấp hơn.
   - **Chặn** — dừng thực thi và trả **Thông báo từ chối** của bạn về cho agent.
   - **Hỏi** — tạm dừng thực thi và tạo một mục chờ xử lý trong [Bản ghi phê duyệt](/help?topic=approval-records).
6. Với quy tắc **Hỏi**, tùy chọn bật **Bật thời gian chờ phê duyệt**, đặt **Thời gian chờ (giây)** và chọn **Tự động từ chối** (khuyến nghị) hoặc **Tự động cho phép**.
7. Giữ bật **Bật quy tắc này** và lưu lại.

### Các mẫu ví dụ

Chặn các lệnh cơ sở dữ liệu mang tính phá hủy bằng biểu thức chính quy Go RE2 (`Mục tiêu khớp: Nội dung đầu vào`, `Kiểu khớp: Biểu thức chính quy`, `Chính sách: Chặn`):

```regex
(?i)\b(drop\s+table|truncate\s+table|mysqldump)\b
```

Yêu cầu phê duyệt của con người trước khi push lên Git hoặc thay đổi gói hệ thống (`Kiểu khớp: Tiền tố argv (chỉ Bash)`, `Chính sách: Hỏi`):

```json
["git", "push"]
```

> [!TIP]
> Quy tắc tiền tố argv như `["git", "push"]` khớp cả `git push`, `git push --force` và `git push origin main` vì các cờ và tham số theo sau không bị giới hạn.

## Cấu hình phê duyệt dự phòng bằng mô hình

Khi một lệnh gọi công cụ nằm trong phạm vi chặn nhưng không khớp quy tắc tĩnh nào, tab **Cấu hình mô hình** cho phép một mô hình thẩm định quyết định cho phép, chuyển lên phê duyệt con người hoặc chặn.

1. Chuyển sang tab **Cấu hình mô hình** và bật **Phê duyệt dự phòng bằng mô hình**.
2. Chọn một hồ sơ LLM riêng (hoặc theo hồ sơ mặc định đang dùng) và chọn **Chế độ thẩm định**:
   - **Câu hỏi đóng** — đánh giá chính sách có cấu trúc, trong đó mã máy chủ đưa ra quyết định cuối cùng và lỗi sẽ chuyển lên con người.
   - **Prompt tự do** — mô hình thẩm định quyết định trực tiếp dựa trên prompt chính sách tùy chỉnh của bạn.
3. Đặt **Thời gian chờ mô hình thẩm định (giây)** và **Khi mô hình gặp lỗi** (khuyến nghị: **Chuyển lên phê duyệt con người** hoặc **Chặn**).
4. Cấu hình **Thời gian chờ phê duyệt tối đa (giây)** và **Hành động mặc định sau khi hết thời gian** cho các quyết định được chuyển cấp, sau đó nhấn **Lưu cấu hình**.

## Bước tiếp theo

- Bảo vệ các tên miền và mạng nhạy cảm trên toàn cục bằng [Chặn tài sản](/help?topic=asset-interception).
- Rà soát các lệnh gọi được chuyển cấp và phán quyết của mô hình trong [Bản ghi phê duyệt](/help?topic=approval-records).
- Hiểu cách lớp chặn kết hợp với cô lập container trong [Sandbox và kiểm soát egress](/help?topic=sandbox-egress).

<!-- en-sha: 497f5434 -->
