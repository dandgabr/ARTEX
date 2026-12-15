# Bảng điều khiển

Sử dụng **Bảng điều khiển** (**Tổng quan → Bảng điều khiển**) để giám sát các chiến dịch đang hoạt động, mức tiêu thụ token, tài sản đã phát hiện, tình trạng lưu lượng HTTP và trạng thái thực thi trong một góc nhìn duy nhất.

![Chỉ số và đo từ xa trên Bảng điều khiển ARTEX](/docs/images/{{locale}}/dashboard.webp)

[Mở Bảng điều khiển](/dashboard "cta")

## Kiểm tra trạng thái chiến dịch trực tiếp

Hàng tóm tắt trên cùng cung cấp cái nhìn tức thì về hoạt động của giao diện điều khiển:

- **Tác vụ đang hoạt động** — số chiến dịch đang lập kế hoạch hoặc đang chạy, kèm liên kết trực tiếp vào từng nhiệm vụ.
- **Nút tài sản** — tổng số tên miền gốc, tên miền con, IP, ứng dụng, dịch vụ và endpoint đã phát hiện.
- **Trao đổi lưu lượng** — số lượng yêu cầu và phản hồi HTTP được proxy ghi lại.
- **Mức dùng token** — lượng token đầu vào, đầu ra và đọc từ bộ đệm (cache-read) trên các nhiệm vụ, kèm biểu đồ xu hướng theo ngày.

> [!TIP]
> Nếu **Mức dùng token** tăng nhanh trong khi **Tác vụ đang hoạt động** không tiến triển, hãy mở các phiên của nhiệm vụ đang chạy và kiểm tra lỗi gọi công cụ lặp lại hoặc cửa sổ ngữ cảnh mô hình cục bộ quá nhỏ.

## Kiểm tra phát hiện và hoạt động nhiệm vụ

Sử dụng các bảng ở giữa để ưu tiên sự chú ý của người vận hành:

1. Kiểm tra phân bổ **Phát hiện** theo mức độ nghiêm trọng (**Nghiêm trọng**, **Cao**, **Trung bình**, **Thấp** và thông tin) và nhảy thẳng tới các mục tác động cao trong [Phát hiện](/function/findings).
2. Rà soát danh sách **Nhiệm vụ** để nhận diện các nhiệm vụ đang chờ phê duyệt, lượt chạy bị tạm dừng hoặc các chiến dịch vừa hoàn thành sẵn sàng xuất báo cáo.
3. Kiểm tra **Phân bố tài sản** để xác minh kết quả khám phá có khớp với bề mặt tấn công dự kiến trong phạm vi của bạn hay không.

## Giám sát lưu lượng và trạng thái hệ thống

Các bảng phía dưới hiển thị tình trạng vận hành mà không cần rời khỏi trang tổng quan:

- **Mã trạng thái lưu lượng** và **Yêu cầu gần đây** — phát hiện các đợt tăng đột biến mã `403`/`429` (WAF chặn hoặc giới hạn tốc độ) hay phản hồi `5xx` trên các host mục tiêu.
- **Trạng thái hệ thống** — xác minh trạng thái **Ghi lưu lượng** và **Mô hình đang dùng** hiện phục vụ các lượt chạy của agent.

> [!NOTE]
> Các chỉ số trên Bảng điều khiển tự động làm mới khi tab trình duyệt đang hiển thị. Chuyển sang **Quản trị → Log** ([Mở Log](/system/logs "cta")) khi bạn cần xem dấu vết lỗi cấp container.

## Hướng dẫn liên quan

- [Nhiệm vụ](/help?topic=tasks) — kiểm soát vòng đời nhiệm vụ, mức độ đồng thời và phạm vi.
- [Phát hiện](/help?topic=findings) — phân loại và xác minh các lỗ hổng hiển thị trong bảng tóm tắt mức độ nghiêm trọng.
- [Log, đo từ xa và cài đặt hệ thống](/help?topic=logs-settings) — tinh chỉnh mức độ đồng thời của worker và kiểm tra log thực thi.

<!-- en-sha: ac16d05d -->
