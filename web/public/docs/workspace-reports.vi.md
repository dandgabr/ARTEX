# Không gian làm việc và báo cáo

Sử dụng **Chức năng → Không gian làm việc** để kiểm tra, tải lên, chỉnh sửa và tải xuống các tệp do agent tạo ra, và dùng tab **Báo cáo** của nhiệm vụ để rà soát và sao chép tài liệu bàn giao kiểm thử xâm nhập.

![Trình duyệt thư mục Không gian làm việc và trang xem trước tệp](/docs/images/{{locale}}/workspace.webp)

## Duyệt tạo phẩm nhiệm vụ trong Không gian làm việc

Mở [Không gian làm việc](/function/workspace "cta") để điều hướng thư mục làm việc dùng chung (`?path=` lưu thư mục hiện hành vào lịch sử trình duyệt).

| Hành động | Hoạt động |
| --- | --- |
| **Mở thư mục** | Nhấp vào một dòng thư mục hoặc dùng thanh breadcrumb để đi lên cây thư mục. |
| **Xem trước / Chỉnh sửa** | Tệp văn bản mở ở khung bên kèm xem trước cú pháp và trình chỉnh sửa nội tuyến; ảnh hiển thị trực tiếp; tệp văn bản quá lớn hiển thị phần cuối; tệp nhị phân gợi ý tải xuống. |
| **Tải lên** | Đẩy wordlist tùy chỉnh, kịch bản PoC hoặc tài liệu mục tiêu vào thư mục hiện tại. |
| **Thư mục mới** | Tạo thư mục con để tổ chức tạo phẩm chiến dịch. |
| **Tải xuống / Xóa** | Xuất từng tệp về máy cục bộ hoặc xóa các tạo phẩm tạm thời. |

> [!WARNING]
> Các chỉnh sửa chưa lưu trong trình chỉnh sửa nội tuyến của Không gian làm việc sẽ kích hoạt cảnh báo rời trang trên trình duyệt. Nhấn **Lưu** trước khi chuyển trang hoặc đóng khung.

## Kiểm tra và sao chép báo cáo nhiệm vụ

Khi một chiến dịch hoàn tất (hoặc sau khi các phát hiện được xác nhận), mở nhiệm vụ trong [Nhiệm vụ](/function/tasks "cta") và chuyển sang tab **Báo cáo**:

1. Rà soát **Báo cáo kiểm thử xâm nhập (Markdown)** đã kết xuất, được tạo từ các phát hiện đã xác minh, phạm vi và bằng chứng của nhiệm vụ.
2. Nhấn **Sao chép** ở tiêu đề thẻ để sao chép toàn bộ mã nguồn Markdown vào bộ nhớ tạm nhằm dán vào mẫu bàn giao hoặc hệ thống theo dõi phiếu của bạn.

> [!NOTE]
> Nếu tab **Báo cáo** hiển thị *Chưa có báo cáo*, chiến dịch chưa tạo báo cáo cuối hoặc chưa có phát hiện nào được xác nhận. Hãy kiểm tra trạng thái nhiệm vụ và [Phát hiện](/help?topic=findings) trước.

## Xuất phát hiện hàng loạt

Khi bạn cần một tài liệu bàn giao độc lập tổng hợp từ một hoặc nhiều nhiệm vụ:

1. Mở [Phát hiện](/function/findings "cta") và lọc theo nhiệm vụ, mức độ nghiêm trọng hoặc trạng thái xác minh.
2. Nhấn **Xuất phát hiện**, chọn phạm vi (các mục đã chọn, bộ lọc hiện tại hoặc toàn bộ phát hiện) và định dạng (ví dụ: **Báo cáo tóm tắt Markdown (một tệp .md duy nhất)**).
3. Trình duyệt tự động tải xuống tệp đã tạo.

## Lưu trữ không gian làm việc đã hoàn tất

Để giải phóng dung lượng ổ đĩa cục bộ mà không làm mất báo cáo, lưu lượng hay tệp không gian làm việc, hãy lưu trữ các nhiệm vụ đã hoàn tất từ [Nhiệm vụ](/function/tasks) vào hệ thống lưu trữ cấu hình trong [Log, đo từ xa và cài đặt hệ thống](/help?topic=logs-settings).

```bash
# Example: verify downloaded report Markdown locally
head -n 40 ./artex-report.md
```

<!-- en-sha: 4fe9a883 -->
