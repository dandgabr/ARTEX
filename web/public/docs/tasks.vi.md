# Nhiệm vụ

Một nhiệm vụ đại diện cho một chiến dịch được ủy quyền: gồm phạm vi nghiêm ngặt, các mục tiêu có thể xác minh tùy chọn cùng các agent planner và worker thực thi kiểm thử bên trong sandbox cô lập.

![Giao diện quản lý Nhiệm vụ](/docs/images/{{locale}}/tasks.webp)

[Mở Nhiệm vụ](/function/tasks "cta")

## Quản lý vòng đời nhiệm vụ

| Trạng thái | Ý nghĩa |
| --- | --- |
| Created | Nhiệm vụ đã được tạo; planner chưa bắt đầu. |
| Planning | Planner phân rã mục tiêu thành các ý định và xây dựng kế hoạch thực thi. |
| Running | Các worker thực thi ý định bên trong sandbox cô lập. |
| Paused / Blocked | Đang chờ phê duyệt của người vận hành, phụ thuộc thất bại hoặc quyết định từ planner. |
| Done | Trạng thái kết thúc; sẵn sàng tạo báo cáo. |

Sử dụng **Tạm dừng** và **Tiếp tục** trên trang chi tiết nhiệm vụ bất cứ lúc nào. Tạm dừng sẽ ngừng thực thi mới trong khi vẫn giữ nguyên phiên, lưu lượng đã ghi và phát hiện. Thêm hoặc chỉnh sửa mục tiêu cuối có thể xác minh sẽ thông báo cho planner và có thể đánh thức một nhiệm vụ đã hoàn tất.

## Xử lý yêu cầu `network_access` tường minh

Các worker không thể truy cập host ngoài **Phạm vi kiểm thử** đã phê duyệt. Khi một agent phát hiện một host liên quan cần liên hệ, nó gọi `network_access` để ghi nhận ý định mà không phân giải DNS hay mở kết nối:

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

Nền tảng trả về một trong ba kết quả:

- `in_scope` — đã nằm trong phạm vi phê duyệt của nhiệm vụ (các kiểm tra thời gian chạy và quy tắc runner vẫn áp dụng khi mở kết nối).
- `approval_pending` — tạo một dòng **Phạm vi kiểm thử** chưa phê duyệt; agent chờ hoặc tiếp tục công việc độc lập thay vì thăm dò lặp lại.
- `denied` — bị chặn bởi quy tắc chặn tài sản hoặc từ chối cứng của runner, ngay cả khi cổng mục tiêu của nhiệm vụ đang tắt.

Để phê duyệt một host đang chờ:

1. Mở nhiệm vụ và đi tới **Tổng quan → Phạm vi kiểm thử**.
2. Thêm chính xác tên miền hoặc IP để nâng cấp dòng đang chờ sang trạng thái đã phê duyệt. Quyền phê duyệt áp dụng trên toàn nhiệm vụ, bao phủ mọi cổng và bao gồm các tên miền con.
3. ARTEX làm mới phạm vi đã phê duyệt trước các lệnh sandbox và kết nối tiếp theo.

> [!WARNING]
> Thu hồi một mục phạm vi chỉ áp dụng cho các thao tác tiếp theo, không ngắt các kết nối đã mở sẵn. Nhấn **Tạm dừng** trên nhiệm vụ nếu bạn cần ngắt tức thì.

## Cấu hình User-Agent máy quét tùy chỉnh (`task_user_agents`)

Với các chiến dịch mà đội SOC, IR hoặc người vận hành WAF cần đối chiếu lưu lượng được ủy quyền trong log, hãy bật User-Agent ARTEX ổn định theo từng nhiệm vụ trong `config.json`:

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- Các khóa là ID nhiệm vụ số nguyên dương đang tồn tại (không có số 0 đứng đầu). Khởi động lại ARTEX sau khi sửa `config.json`; các mục có ID nhiệm vụ chưa tồn tại lúc khởi động sẽ bị bỏ qua trong tiến trình đó.
- `origins` phải liệt kê chính xác dạng `scheme://host[:port]` (không ký tự đại diện, đường dẫn, truy vấn, mảnh `#` hay thông tin xác thực).
- `reference` là tùy chọn (1–64 chữ cái ASCII, chữ số, `.`, `_` hoặc `-`). Nhiệm vụ `123` gửi `ARTEX-Assessment/1.0 (engagement=FS-17)`; nhiệm vụ `456` gửi `ARTEX-Assessment/1.0`.
- Giai đoạn 1 áp dụng cho các yêu cầu HTTP của công cụ tùy chỉnh ARTEX (và chỉ giữ nhãn khi chuyển hướng vẫn nằm trên origin ban đầu). Header `User-Agent` đặt tường minh cho từng yêu cầu sẽ có độ ưu tiên cao hơn.

> [!IMPORTANT]
> Chỉ xem User-Agent là siêu dữ liệu đối chiếu — tuyệt đối không dùng riêng nó làm danh sách cho phép WAF hay bằng chứng ủy quyền. Không đưa mã phiếu mật, thông tin xác thực hay dữ liệu cá nhân vào `reference`.

## Đối chiếu lưu lượng chiến dịch với log WAF

So sánh bản ghi lượt chạy đã xuất với log phía bên phòng thủ ngoại tuyến bằng Python 3.9+:

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

Truyền thêm `--check-required-ua` khi chương trình yêu cầu User-Agent chính xác, hoặc `--task-manifest /path/to/manifest.json` (gói lưu trữ định dạng v3) để quy chiếu các sự kiện `X-Request-ID` công khai đã xác thực về đúng nhiệm vụ.

## Tinh chỉnh mức độ đồng thời của worker

Đặt số lượng worker chạy đồng thời trong **Quản trị → Cài đặt hệ thống** ([Mở Cài đặt hệ thống](/system/settings "cta")). Cài đặt áp dụng cho các nhiệm vụ khởi chạy sau thay đổi: `1` chạy tuần tự; `2+` chạy song song các ý định trong giới hạn tốc độ LLM của bạn.

## Hướng dẫn liên quan

- [Chạy nhiệm vụ đầu tiên của bạn](/help?topic=first-engagement) — hướng dẫn tối giản từ phạm vi đến báo cáo.
- [Bản ghi phê duyệt](/help?topic=approval-records) — rà soát và kiểm toán quyết định của người vận hành.
- [Sandbox và kiểm soát egress](/help?topic=sandbox-egress) — cách cô lập container và trung gian egress proxy hoạt động.

<!-- en-sha: e8f0f55b -->
