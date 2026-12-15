# Trình duyệt

Sử dụng **Chức năng → Trình duyệt** để quan sát phiên bản Chromium dùng chung do các agent điều khiển qua MCP, tiếp quản điều khiển thủ công khi luồng cần tương tác của con người (CAPTCHA, SSO, OTP) và trả lại quyền điều khiển mà không làm mất cookie hay trạng thái phiên.

![Chế độ xem trực tiếp Trình duyệt dùng chung với bộ chọn tab, thanh địa chỉ và nút Tiếp quản](/docs/images/{{locale}}/browser.webp)

## Xem trực tiếp trình duyệt dùng chung

Mở [Trình duyệt](/function/browser "cta") để kết nối tới luồng screencast CDP trực tiếp (`/api/browser/stream` qua SSE).

- Thanh công cụ hiển thị các tab đang mở, điều khiển điều hướng (**Quay lại**, **Tiến tới**, **Tải lại**, **Tab mới**), thanh địa chỉ và trạng thái hiện tại là agent hay người vận hành đang nắm quyền điều khiển.
- Toàn bộ lưu lượng HTTP/HTTPS từ trình duyệt dùng chung đều đi qua proxy ghi lưu lượng của ARTEX khi tính năng ghi lưu lượng được bật, vì vậy các trang đã truy cập sẽ tự động xuất hiện trong [Lưu lượng](/help?topic=traffic-proxy).

## Tiếp quản và trả lại quyền điều khiển

Khi một agent gặp biểu mẫu đăng nhập, thử thách MFA hoặc cổng chống bot:

1. Nhấn **Tiếp quản** trên thanh trên cùng. Các lệnh gọi công cụ trình duyệt của agent sẽ tạm dừng an toàn trong khi bạn giữ quyền điều khiển.
2. Nhấp, gõ, cuộn hoặc điều hướng trực tiếp trong khung hiển thị trực tiếp để hoàn tất đăng nhập, nhập OTP hoặc giải thử thách.
3. Nhấn **Trả lại** khi phiên đã xác thực sẵn sàng. Agent sẽ tiếp tục ngay tại **cùng tab đó** với **cùng cookie và trạng thái DOM**.

> [!TIP]
> Bạn cũng có thể khởi động trình duyệt dùng chung thủ công bằng nút **Khởi động trình duyệt** trước khi chạy nhiệm vụ nếu muốn xác thực trước một phiên SSO phức tạp.

## Điều hướng URL giao diện điều khiển và liên kết sâu

ARTEX lưu trạng thái chế độ xem trong tham số truy vấn URL để nút **Quay lại** / **Tiến tới** của trình duyệt hoạt động mượt mà giữa các tab và khung kiểm tra mà không ghi bí mật hay dữ liệu biểu mẫu vào URL:

| Chế độ xem giao diện | Tham số truy vấn |
| --- | --- |
| Chi tiết nhiệm vụ, chi tiết phát hiện, lưu trữ, tài sản, mô hình, quy tắc, công cụ, thông báo | `tab` |
| Nhóm phát hiện | `view` |
| Cuộc trò chuyện (bao gồm cả bản nháp trống) | `c` |
| Thư mục không gian làm việc | `path` |
| Khung kiểm tra lưu lượng / thực thi công cụ / bản ghi LLM | `exchange` / `command` / `record` |
| Quay lại theo ngữ cảnh từ một phát hiện mở bên trong nhiệm vụ | `from_task` |

> [!NOTE]
> Các mục chọn trong khung kiểm tra (`exchange`, `command`, `record`) giữ tối đa 100 dòng đã truy cập trong bộ nhớ để hỗ trợ điều hướng Quay lại/Tiến tới phía client. Sau khi tải lại toàn bộ trang, dòng được chọn phải có mặt trong danh sách đã tải.

## Chạy kiểm thử hồi quy điều hướng trình duyệt (phát triển)

Nếu bạn chỉnh sửa định tuyến giao diện điều khiển hoặc các hook điều hướng, hãy chạy bộ kiểm thử đơn vị và kịch bản hồi quy Playwright trên frontend mô phỏng (không bao giờ chạy trên tập dữ liệu sản xuất):

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```

<!-- en-sha: d5f12f74 -->
