# Thực thi công cụ và ghi LLM

Sử dụng **Chức năng → Thực thi công cụ** để kiểm toán mọi công cụ và lệnh shell do agent thực thi, và **Chức năng → Ghi LLM** để ghi lại và kiểm tra bản ghi prompt/phản hồi thô của mô hình khi gỡ lỗi hành vi của agent.

## Kiểm toán thực thi công cụ

Mở [Thực thi công cụ](/function/commands "cta") để xem log theo trình tự thời gian của mọi lệnh gọi công cụ được thực thi trên các nhiệm vụ.

![Bảng Thực thi công cụ với bộ lọc nhiệm vụ, thanh tìm kiếm và thống kê lệnh gọi](/docs/images/{{locale}}/commands.webp)

### Lọc và kiểm tra các lượt chạy

- Lọc theo **Nhiệm vụ** hoặc nhập từ khóa vào ô tìm kiếm để khớp tên công cụ, lệnh shell hoặc tham số JSON.
- Với lệnh gọi Bash, ARTEX bóc vỏ `{"command":"..."}` để hiển thị trực tiếp lệnh thô trong bảng; các công cụ khác hiển thị tham số JSON được định dạng dễ đọc.
- Nhấp vào bất kỳ dòng nào (`?command=` lưu trang chi tiết đang mở vào lịch sử trình duyệt) để kiểm tra đầy đủ đầu vào, đầu ra stdout/stderr, mã thoát, thời lượng và dấu thời gian.

### Rà soát thống kê lệnh gọi

Nhấn **Thống kê lệnh gọi** để mở hộp thoại **Xếp hạng lệnh gọi** cho tập dữ liệu đang lọc. Dùng thống kê này để phát hiện các công cụ gây nhiễu, lỗi lặp lại hoặc đột biến lỗi trước khi tinh chỉnh liên kết trong [Công cụ và Ghidra](/help?topic=tools-ghidra) hoặc [Quy tắc chặn](/help?topic=interception-rules).

## Ghi và kiểm tra các trao đổi LLM

Mở [Ghi LLM](/function/llm-records "cta") để kiểm tra đầy đủ payload yêu cầu và phản hồi của mô hình, số lượng token và độ trễ cho từng lượt.

![Công tắc Ghi LLM, thanh bộ lọc và khung kiểm tra prompt/phản hồi](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **Ghi LLM tắt theo mặc định** (`settings.llm_record`). Khi tắt, backend không ghi lại bất kỳ payload prompt/phản hồi nào. Hãy bật công tắc ghi trên trang trước khi khởi chạy lượt bạn muốn truy vết.

### Lọc, kiểm tra và dọn dẹp bản ghi

1. Bật công tắc **Ghi LLM** để bắt đầu ghi các lượt chạy trên planner, worker và agent trò chuyện.
2. Thu hẹp bản ghi theo **Nhiệm vụ**, **Phiên** hoặc **Mô hình** để cô lập một vòng lặp suy luận cụ thể.
3. Nhấp vào một bản ghi (`?record=` theo dõi mục đang chọn) để xem yêu cầu JSON đã định dạng, phản hồi mô hình, lệnh gọi công cụ, độ trễ và mức dùng token; dùng nút sao chép trên mỗi khung để trích xuất đoạn dữ liệu.
4. Khi gỡ lỗi xong, tắt công tắc ghi và dùng thao tác xóa theo nhiệm vụ để dọn sạch bản ghi LLM đã lưu cho một nhiệm vụ cụ thể.

> [!WARNING]
> Các trao đổi LLM đã ghi có thể chứa dữ liệu mục tiêu nhạy cảm, token phiên và đầu ra công cụ. Hãy tắt ghi khi bạn không cần phân tích pháp y ở mức prompt và xóa sạch bản ghi nhiệm vụ trước khi chia sẻ bản sao lưu.

## Đối chiếu bằng chứng giữa các màn hình

Để có dấu vết kiểm toán đầy đủ cho một chiến dịch, hãy kết hợp hai màn hình này với:

- [Lưu lượng, HAR, so sánh danh tính và proxy](/help?topic=traffic-proxy) để xem các gói tin HTTP thô sinh ra bởi một lệnh.
- [Log, đo từ xa và cài đặt hệ thống](/help?topic=logs-settings) để xem log thực thi cấp tiến trình và đo từ xa nén ngữ cảnh (`ARTEX_CONTEXT_TELEMETRY`).

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```

<!-- en-sha: 6385e39a -->
