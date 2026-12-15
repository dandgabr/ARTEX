# Khắc phục sự cố

Tài liệu tra cứu từ triệu chứng đến cách khắc phục cho hồ sơ LLM, nhiệm vụ bị treo, mô hình cục bộ tự lưu trữ, egress/proxy, tự động hóa trình duyệt và chẩn đoán qua log.

[Mở Log](/system/logs "cta") [Mở Cài đặt hệ thống](/system/settings "cta") [Mở LLM](/system/llm "cta")

## Lỗi LLM và nhà cung cấp

| Triệu chứng | Nguyên nhân khả dĩ | Cách khắc phục |
| --- | --- | --- |
| Nhiệm vụ dừng mãi ở trạng thái **Planning** và không điều phối worker | Không có hồ sơ LLM khỏe mạnh, API key không hợp lệ hoặc cầu dao ngắt mạch nhà cung cấp đang mở | Mở **Hệ thống → LLM**, chạy kiểm tra tình trạng trên hồ sơ đang dùng, kiểm tra trạng thái ngắt mạch, sửa thông tin xác thực hoặc chuyển sang hồ sơ failover. |
| Lỗi `401 Unauthorized` hoặc `403 Forbidden` khi gọi LLM | API key hết hạn, bị thu hồi hoặc sai nhà cung cấp; sai giao thức (Anthropic so với tương thích OpenAI) | Nhập lại key trong **Hệ thống → LLM** và xác minh base URL cùng giao thức khớp với nhà cung cấp. |
| Thường xuyên gặp giới hạn tốc độ `429` hoặc lượt chạy chậm | Quá nhiều worker đồng thời dùng chung một key bị giới hạn tốc độ | Giảm **Mức đồng thời công việc** trong **Hệ thống → Cài đặt hệ thống** hoặc thêm hồ sơ phụ vào nhóm failover. |
| Không có gì diễn ra sau khi tạo nhiệm vụ | Planner đang chờ các yêu cầu LLM bị lỗi hoặc hết thời gian | Kiểm tra **Vận hành → Ghi LLM** (`/function/llm-records`) để xem chính xác mã trạng thái HTTP và nội dung lỗi. |

## Nhiệm vụ bị kẹt hoặc không khởi chạy

| Triệu chứng | Nguyên nhân khả dĩ | Cách khắc phục |
| --- | --- | --- |
| "No workers available" | Mức đồng thời worker bằng `0` hoặc container `artex-runner` đang dừng | Đặt **Mức đồng thời công việc** ≥ 1 trong **Hệ thống → Cài đặt hệ thống** và xác minh `artex-runner` khỏe mạnh (`docker compose ps`). |
| Nhiệm vụ lỗi ngay lúc bắt đầu với lỗi cô lập | Container worker thất bại bài tự kiểm tra cô lập sandbox (thường gặp trên Docker Desktop macOS/Windows khi thiếu overlay) | Khởi động kèm overlay compose cho desktop (`docker-compose.desktop.yml`). Giữ bật `ARTEX_SANDBOX=required`. |
| Worker tạm dừng giữa nhiệm vụ và không có phát hiện mới | Có yêu cầu phê duyệt con người đang chờ, chặn lệnh hoặc mục tiêu có cổng kiểm soát | Mở **Hệ thống → Bản ghi phê duyệt** (`/system/intercept/approvals`) hoặc trang chi tiết nhiệm vụ và cho phép/từ chối các yêu cầu đang chờ. |
| Quá trình khám phá dừng sớm với 0 phát hiện | Phạm vi nhiệm vụ quá hẹp, không thể kết nối hoặc bị quy tắc chặn tài sản toàn cục chặn | Xem lại phạm vi nhiệm vụ trong [Nhiệm vụ](/help?topic=tasks), kiểm tra [Chặn tài sản](/help?topic=asset-interception) và xem **Đồ thị bao phủ** của nhiệm vụ. |
| Báo cáo bị đánh dấu **Cũ (Stale)** | Bằng chứng đã thay đổi sau khi tạo báo cáo (do kiểm thử lại hoặc mới liên kết thêm lưu lượng) | Tạo lại báo cáo từ [Không gian làm việc và báo cáo](/help?topic=workspace-reports) — báo cáo không bao giờ bị ghi đè âm thầm. |

## Mô hình tự lưu trữ và cục bộ (bốn lỗi chặn ngầm)

Trên mô hình tự lưu trữ (Ollama, vLLM, `llama-server`, LM Studio), bốn sai sót cấu hình sẽ thất bại **mà không có thông báo lỗi**: phát hiện vẫn xuất hiện, mục tiêu vẫn mở và nhiệm vụ chạy tới khi hết giờ vì `prove_goal` đòi hỏi bằng chứng đã xác minh.

| Triệu chứng | Nguyên nhân khả dĩ | Cách khắc phục |
| --- | --- | --- |
| Có phát hiện, `prove_goal` liên tục từ chối, mục tiêu mở tới khi hết giờ | **1. Ghi lưu lượng đang tắt** (`traffic_capture` tắt theo mặc định; phát hiện HTTP cần lưu lượng đã ghi và xác minh để chứng minh mục tiêu) | Bật **Ghi lưu lượng** trong **Quản trị → Cài đặt hệ thống**. |
| Lưu lượng đã được ghi, nhưng phát hiện web vẫn không có lưu lượng liên kết cho `prove_goal` | **2. Tự động liên kết lưu lượng cho agent đang tắt** (`agent_traffic_binding` tắt theo mặc định, ẩn công cụ liên kết và các trường lưu lượng của `report_finding`) | Bật **Tự động liên kết lưu lượng cho agent** trong **Quản trị → Cài đặt hệ thống**. |
| Lỗi tràn ngữ cảnh từ máy chủ mô hình hoặc treo lâu sau nhiều lượt | **3. `context_window_k` vẫn để `0`** (ARTEX mặc định `0` là cửa sổ `200K`, nên mô hình phục vụ ở `128K` trở xuống sẽ tràn trước khi nén ngữ cảnh bắt đầu) | Đặt **Cửa sổ ngữ cảnh** trên hồ sơ trong **Hệ thống → LLM** thấp hơn một chút so với cửa sổ máy chủ (ví dụ `120` cho máy chủ `128K`). |
| Nhiều ý định chạm giới hạn thời gian trong khi máy chủ mô hình xếp hàng yêu cầu | **4. Quá ít slot song song trên máy chủ mô hình** (ARTEX gửi xấp xỉ `workers + 3` lời gọi mô hình đồng thời) | Tăng số slot song song trên máy chủ (ví dụ `llama-server --parallel 5` cho 2 worker) hoặc giảm **Mức đồng thời công việc**. |
| Dữ kiện trích dẫn đầu ra công cụ nhưng không bao giờ được tính là bằng chứng | Đang chạy bản dựng cũ trước `#1098`, nơi mô hình nhỏ bỏ qua `confidence` trong `record_fact` | Nâng cấp ARTEX để dữ kiện có công cụ hậu thuẫn tự động mặc định `observed`. |

> [!TIP]
> Để xác nhận lượt chạy kết thúc **bằng bằng chứng**, hãy kiểm tra mọi mục tiêu đạt được đều nêu tên phát hiện hoặc dữ kiện chứng minh, phát hiện web có lưu lượng liên kết vai trò `proof`, và phần lớn lời gọi `prove_goal` trong hoạt động nhiệm vụ được chấp nhận thay vì bị từ chối.

## Proxy, egress và sandbox

| Triệu chứng | Nguyên nhân khả dĩ | Cách khắc phục |
| --- | --- | --- |
| Agent báo không thể kết nối tới mục tiêu | Mục tiêu nằm ngoài phạm vi ủy quyền của nhiệm vụ hoặc bị [Chặn tài sản](/help?topic=asset-interception) chặn | Xác nhận host/CIDR nằm trong phạm vi, kiểm tra `data/egress-audit` trong thư mục dữ liệu nhiệm vụ, phê duyệt mục phạm vi nếu được ủy quyền rồi tiếp tục. |
| Công cụ CLI bỏ qua **Proxy toàn cục** SOCKS5 đã cấu hình | **Ghi lưu lượng** đang tắt nên các công cụ phải tự tuân thủ `ALL_PROXY` | Bật **Ghi lưu lượng** trong **Quản trị → Cài đặt hệ thống** để proxy MITM tự động kết nối trong suốt qua proxy SOCKS5 thượng nguồn. |
| Tải lên kho lưu trữ S3 bị từ chối | Chế độ SSE của bucket hoặc KMS ARN không khớp `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID`, hoặc endpoint trả về chuyển hướng HTTP | Khớp cấu hình mã hóa mặc định của bucket, dùng endpoint HTTPS cuối không chuyển hướng và kiểm thử bằng `go run ./cmd/artex-archive-check`. |

> [!WARNING]
> Tuyệt đối không tắt `ARTEX_SANDBOX=required` để lách lỗi cô lập — hãy sửa container runtime hoặc compose overlay.

## Tự động hóa trình duyệt

| Triệu chứng | Nguyên nhân khả dĩ | Cách khắc phục |
| --- | --- | --- |
| Trình duyệt headless không khởi chạy được hoặc sập ngay lập tức | Thiếu bộ nhớ dùng chung (`/dev/shm`) hoặc thiếu quyền sandbox Chromium trong container runner | Đảm bảo `artex-runner` được cấp đủ bộ nhớ/shm và kiểm tra log runner để xem stderr của Chromium. |
| Lỗi chứng chỉ TLS bên trong phiên trình duyệt | Chứng chỉ CA MITM của tính năng ghi lưu lượng chưa được ngữ cảnh trình duyệt tin cậy | Khởi động lại nhiệm vụ sau khi bật/tắt **Ghi lưu lượng** để môi trường worker và ngữ cảnh trình duyệt nhận CA MITM hiện tại. |
| Điều hướng SPA lặp vòng quay lại trang đăng nhập | Cookie phiên hết hạn hoặc token CSRF/chống bot xoay vòng giữa lượt chạy | Mở **Vận hành → Trình duyệt** (`/function/browser`), kiểm tra phiên trực tiếp/ảnh chụp DOM, làm mới thông tin xác thực hoặc hướng dẫn agent qua [Trò chuyện](/help?topic=chat). |

## Chẩn đoán qua log

Thu thập các thông tin sau trước khi chuyển cấp hoặc mở issue:

1. **Phiên bản ARTEX** — được ghi khi khởi động (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Log trực tiếp và lịch sử** — lọc theo `error` hoặc `warn` trong **Quản trị → Log**, hoặc chạy:

```bash
docker compose logs --since 30m artex artex-runner
```

3. **Đo từ xa kích thước ngữ cảnh** — kiểm tra mức tăng token và tỷ lệ trúng bộ đệm theo từng worker/mô hình:

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> Rà soát log trước khi chia sẻ công khai. Log backend và lưu lượng đã ghi có thể chứa thông tin xác thực, cookie phiên hoặc dữ liệu mục tiêu nhạy cảm.

<!-- en-sha: cc03969f -->
