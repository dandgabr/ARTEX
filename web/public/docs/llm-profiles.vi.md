# Hồ sơ LLM và mô hình cục bộ

Cấu hình nhà cung cấp mô hình, nhóm dự phòng failover và giới hạn theo từng hồ sơ trong **Hệ thống → LLM**, đồng thời xác minh bốn thiết lập bắt buộc để mô hình tự lưu trữ có thể hoàn tất nhiệm vụ bằng bằng chứng.

![Cấu hình hồ sơ LLM](/docs/images/{{locale}}/llm.webp)

[Mở LLM](/system/llm "cta")

## Tạo và chuyển đổi hồ sơ

1. Mở **Hệ thống → LLM** và thêm hồ sơ cho Anthropic, endpoint tương thích OpenAI hoặc máy chủ cục bộ (`llama-server`, vLLM, Ollama, LM Studio).
2. Thiết lập **Base URL**, **API key** (nếu endpoint yêu cầu) và định danh **Mô hình**.
3. Đặt **Cửa sổ ngữ cảnh (K)** bằng kích thước ngữ cảnh khả dụng của mô hình tính theo nghìn token (nhỏ hơn một chút so với cửa sổ máy chủ cung cấp). Để **Token đầu ra tối đa** ở `0` để dùng mặc định của máy chủ, hoặc tăng lên nếu mô hình suy luận bị cắt cụt giữa chừng.
4. Nhấn **Kiểm tra kết nối** để xác nhận endpoint phản hồi trước khi kích hoạt hồ sơ.
5. Kích hoạt hồ sơ trên toàn cục hoặc gắn nó cho một agent cụ thể trong [Agent và Dreamer](/help?topic=agents-dreamer).

> [!TIP]
> Giữ riêng các hồ sơ mô hình cao cấp đắt tiền cho một agent duy nhất (như planner) bằng cách đánh dấu hồ sơ đó là loại trừ khỏi đích failover. Các agent khác sẽ không tiêu tốn hạn mức của nó khi nhà cung cấp riêng gặp sự cố.

## Nhóm failover và xoay vòng worker

Trong mục **LLM Pool · Failover**, ARTEX hỗ trợ hai chiến lược đa hồ sơ:

- **Failover theo thứ tự** — Các worker dùng chung hồ sơ đang hoạt động và chuyển sang hồ sơ khỏe mạnh kế tiếp trong nhóm khi cạn hạn mức hoặc nhà cung cấp lỗi lặp lại.
- **Xoay vòng worker đa LLM** — Phân bổ các worker chạy đồng thời qua các hồ sơ khỏe mạnh để san tải giới hạn tốc độ.

Hãy dùng **Kiểm tra kết nối** cho mọi hồ sơ trong nhóm để failover không bao giờ rơi vào một endpoint chưa kiểm chứng.

## Danh sách kiểm tra: 4 lỗi chặn ngầm trên mô hình cục bộ

ARTEX đóng mục tiêu nhiệm vụ dựa trên bằng chứng: `prove_goal` chỉ chấp nhận phát hiện hoặc dữ kiện có bằng chứng đã xác minh đi kèm. Với mô hình đám mây cao cấp, giá trị mặc định thường hoạt động tốt, nhưng trên mô hình tự lưu trữ có bốn thiết lập sẽ thất bại **mà không báo lỗi** — phát hiện vẫn xuất hiện, mục tiêu vẫn mở và nhiệm vụ kết thúc do hết thời gian.

Hãy xác minh cả bốn mục trước khi chạy chiến dịch mô hình cục bộ đầu tiên:

- [ ] **1. Đã bật Ghi lưu lượng (`traffic_capture`)** — `prove_goal` chỉ đóng mục tiêu với phát hiện HTTP khi có lưu lượng ghi được đã xác minh liên kết vào phát hiện đó. Ghi lưu lượng tắt theo mặc định; hãy bật trong [Cài đặt hệ thống](/system/settings "cta") (`traffic_capture`).
- [ ] **2. Đã bật Tự động liên kết lưu lượng cho agent (`agent_traffic_binding`)** — Khi tắt (mặc định), agent không bao giờ thấy công cụ liên kết hay các trường lưu lượng của `report_finding`, nên phát hiện web không thể gắn trao đổi `proof`. Hãy bật **Tự động liên kết lưu lượng cho agent** trong **Hệ thống → Cài đặt hệ thống** (lưu ý tính năng này tiêu thụ thêm token).
- [ ] **3. Đã thiết lập tường minh Cửa sổ ngữ cảnh (`context_window_k`)** — Để `context_window_k = 0` khiến ARTEX mặc định cửa sổ **200K** cho cơ chế nén ngữ cảnh. Một mô hình cục bộ chạy ở 128K trở xuống sẽ tràn ngữ cảnh trước khi nén được kích hoạt. Hãy đặt **Cửa sổ ngữ cảnh (K)** thấp hơn một chút so với cửa sổ phục vụ (ví dụ `120` cho ngữ cảnh 128K).
- [ ] **4. Đủ slot song song trên máy chủ mô hình** — ARTEX thực hiện xấp xỉ `workers + 3` lời gọi mô hình đồng thời (các worker cộng planner và mainagent). Quá ít slot khiến yêu cầu bị xếp hàng cho đến khi ý định hết thời gian. Với 2 worker, hãy cấu hình tối thiểu **5 slot song song**.

```bash
# Example: llama-server with 5 parallel slots and 128K context per slot
llama-server \
  --model /models/your-model.gguf \
  --host 0.0.0.0 --port 8080 \
  --parallel 5 \
  --ctx-size 655360
```

> [!WARNING]
> Chỉ nhắc trong prompt (bảo một mô hình cục bộ nhỏ tự liên kết lưu lượng hay gắn nhãn độ tin cậy) là không đáng tin cậy. Hãy áp đặt đủ bốn thiết lập trên ở cấp nền tảng và máy chủ.

## Xác minh lượt chạy mô hình cục bộ

Đừng chỉ dựa vào trạng thái hoàn thành của nhiệm vụ:

| Triệu chứng | Nguyên nhân khả dĩ |
| --- | --- |
| Có phát hiện nhưng `prove_goal` liên tục từ chối, mục tiêu vẫn mở tới khi hết giờ | `traffic_capture` hoặc `agent_traffic_binding` đang tắt |
| Lỗi tràn ngữ cảnh hoặc treo lâu sau nhiều lượt | `context_window_k` vẫn để `0` trên mô hình có cửa sổ nhỏ hơn |
| Các ý định chạm giới hạn thời gian trong khi máy chủ xếp hàng yêu cầu | Quá ít slot song song cho `workers + 3` lời gọi đồng thời |

Kiểm tra mục tiêu và log hoạt động của nhiệm vụ: mỗi mục tiêu đạt được phải trích dẫn phát hiện hoặc dữ kiện chứng minh tương ứng, và phát hiện web phải mang lưu lượng liên kết với vai trò `proof`. Xem [Khắc phục sự cố](/help?topic=troubleshooting) nếu lời gọi nhà cung cấp vẫn thất bại.

<!-- en-sha: d6641065 -->
