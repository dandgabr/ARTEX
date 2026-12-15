# Chạy nhiệm vụ đầu tiên của bạn

Khi đã có một hồ sơ LLM hoạt động ổn định, bạn sẵn sàng khởi chạy một chiến dịch được ủy quyền, theo dõi planner và các worker vận hành, phê duyệt các hành động bị kiểm soát và xuất báo cáo.

![Danh sách Nhiệm vụ và chế độ xem vòng đời](/docs/images/{{locale}}/tasks.webp)

## 1. Tạo nhiệm vụ có phạm vi

1. Mở **Chiến dịch → Nhiệm vụ** ([Mở Nhiệm vụ](/function/tasks "cta")).
2. Nhấn **Tác vụ mới** và đặt tên rõ ràng cho chiến dịch.
3. Xác định **Phạm vi kiểm thử** chỉ gồm chính xác các mục tiêu được ủy quyền (tên miền, host hoặc CIDR), ví dụ:

```text
app.staging.example.test
api.staging.example.test
10.20.30.0/24
```

4. Thêm các **mục tiêu cuối có thể xác minh** ngắn gọn (ví dụ: "Xác minh ranh giới xác thực trên `/api/v1` và kiểm tra các tuyến quản trị bị lộ").
5. Tạo và khởi chạy nhiệm vụ.

> [!TIP]
> Hãy bắt đầu với phạm vi hẹp. Phạm vi chặt chẽ giúp worker tập trung, giảm mức dùng token và hạn chế các yêu cầu egress bị chặn.

## 2. Theo dõi thực thi và xử lý phê duyệt

Mở trang chi tiết nhiệm vụ để giám sát tiến độ theo thời gian thực:

1. Theo dõi **Planner** phân rã mục tiêu của bạn thành các ý định và điều phối các **Worker** cô lập.
2. Kiểm tra các phiên trực tiếp, tài sản đã phát hiện và lưu lượng HTTP đã ghi khi quá trình rà quét diễn ra.
3. Nếu một hành động kích hoạt rào chắn an toàn hoặc yêu cầu host ngoài phạm vi, hãy rà soát và nhấn **Phê duyệt** hoặc từ chối ngay trong giao diện nhiệm vụ hoặc tại **Rào chắn an toàn → Bản ghi phê duyệt** ([Mở Bản ghi phê duyệt](/system/intercept/approvals "cta")).

> [!NOTE]
> Một yêu cầu chờ phê duyệt chỉ tạm dừng ý định bị ảnh hưởng. Các ý định độc lập khác vẫn tiếp tục chạy.

## 3. Rà soát phát hiện và xuất báo cáo

1. Mở **Chiến dịch → Phát hiện** ([Mở Phát hiện](/function/findings "cta")) hoặc tab **Phát hiện** của nhiệm vụ để kiểm tra các vấn đề đã xác nhận và bằng chứng HTTP liên kết.
2. Điều chỉnh mức độ nghiêm trọng hoặc loại bỏ mọi phát hiện bạn không muốn đưa vào tài liệu bàn giao.
3. Mở **Chiến dịch → Không gian làm việc** ([Mở Không gian làm việc](/function/workspace "cta")) hoặc tab **Báo cáo** của nhiệm vụ để tạo và xuất báo cáo cuối cùng.

## Bước tiếp theo

- Tìm hiểu trạng thái nhiệm vụ, yêu cầu `network_access` và User-Agent của máy quét trong [Nhiệm vụ](/help?topic=tasks).
- Nắm vững liên kết bằng chứng, kiểm thử lại và phân loại CVE/GHSA trong [Phát hiện](/help?topic=findings).
- Tùy chỉnh và xuất sản phẩm bàn giao trong [Không gian làm việc và báo cáo](/help?topic=workspace-reports).

<!-- en-sha: 3fb4eeab -->
