# Tài sản và đồng bộ

Sử dụng **Chức năng → Tài sản** để duyệt, lọc và tổ chức bề mặt tấn công phát hiện được trong các đợt kiểm thử, và **Chức năng → Đồng bộ tài sản** để nhập danh mục bên ngoài như ScopeSentry.

![Bảng danh mục Tài sản với các tab công ty và loại tài sản](/docs/images/{{locale}}/assets.webp)

## Điều hướng danh mục tài sản

Mở [Tài sản](/function/assets "cta") và sử dụng bộ chuyển đổi công ty ở thanh bên để thu hẹp mọi tab về một dự án hoặc công ty duy nhất.

Giao diện được tổ chức thành bảy tab (được theo dõi qua tham số URL `?tab=`):

| Tab | Nội dung lưu trữ |
| --- | --- |
| **Các công ty** | Tổ chức cấp cao nhất và các định nghĩa phạm vi tài sản tái sử dụng của họ. |
| **Tên miền gốc** | Tên miền đỉnh (apex) liên kết với một công ty hoặc nhiệm vụ. |
| **IP** | Các host đơn lẻ và dải CIDR. |
| **Tên miền con** | Các FQDN và bản ghi DNS đã phát hiện. |
| **Ứng dụng** | Định danh ứng dụng di động hoặc web (bundle ID, danh mục, hồ sơ đăng ký). |
| **Dịch vụ** | Tổ hợp host/cổng/giao thức đang mở và banner phát hiện được. |
| **Các endpoint** | Phương thức HTTP, đường dẫn và mã trạng thái cụ thể ghi nhận trong quá trình kiểm thử. |

## Tìm kiếm bằng DSL tài sản

Sử dụng thanh tìm kiếm phía trên bảng để lọc tài sản theo các trường có cấu trúc thay vì cuộn qua từng trang:

```text
host:api.example.com status:200
```

Kết hợp bộ lọc với điều khiển phân trang (`25`–`200` dòng mỗi trang) và nhấn **Làm mới** để cập nhật các tài sản mới do worker đang chạy phát hiện.

> [!TIP]
> Định nghĩa **Phạm vi tài sản** của công ty một lần trong tab **Các công ty** để có thể đính kèm hoặc nối thêm phạm vi đó khi tạo đợt kiểm thử mới trong [Nhiệm vụ](/help?topic=tasks).

## Bảo vệ các host nhạy cảm

Các mục trong danh mục chỉ mang tính thông tin; chúng không tự động cấp quyền egress. Để đảm bảo các host sản xuất hoặc dải CIDR không bao giờ bị rà quét ngay cả khi worker phát hiện ra, hãy thêm quy tắc từ chối trong [Chặn tài sản](/help?topic=asset-interception).

## Đồng bộ danh mục bên ngoài

Mở [Đồng bộ tài sản](/function/sync "cta") để kéo tài sản từ các nền tảng trinh sát bên ngoài vào ARTEX.

![Màn hình Đồng bộ tài sản cấu hình cho ScopeSentry](/docs/images/{{locale}}/sync.webp)

### Cấu hình ScopeSentry

1. Trong tab **ScopeSentry**, nhấn để tạo nguồn dữ liệu nếu chưa tồn tại.
2. Nhập **URL** gốc của ScopeSentry và **API Key** (`X-API-Key`), sau đó lưu và bật nguồn.
3. Chờ thẻ trạng thái báo nguồn có thể kết nối.

### Chạy đồng bộ có chọn lọc

1. Chọn chiều đồng bộ (**Theo dự án** hoặc **Theo nhiệm vụ**) và đánh dấu các mục bạn muốn nhập.
2. Chọn các loại tài sản cần kéo: **Tên miền con**, **Dịch vụ** hoặc **Ứng dụng**.
3. Kích hoạt đồng bộ; các bản ghi đã nhập xuất hiện ngay lập tức trong **Chức năng → Tài sản** và có thể được tham chiếu bởi các nhiệm vụ mới.

> [!NOTE]
> Tài sản đã nhập được lưu vào danh mục mà không tự động cấp quyền egress cho worker. Bạn vẫn cần phê duyệt chính xác phạm vi mục tiêu trên từng nhiệm vụ trong [Nhiệm vụ](/help?topic=tasks).

<!-- en-sha: a5f55490 -->
