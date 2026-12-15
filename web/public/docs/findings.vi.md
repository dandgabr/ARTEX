# Phát hiện

Phát hiện là một vấn đề bảo mật đã được xác nhận, có bằng chứng đi kèm và được ghi nhận trong quá trình thực hiện nhiệm vụ. Sử dụng **Chiến dịch → Phát hiện** để rà soát bằng chứng, liên kết lưu lượng HTTP đã ghi, kích hoạt kiểm thử lại và xác minh các cảnh báo được trích dẫn trước khi xuất báo cáo.

![Danh sách Phát hiện và chế độ xem chi tiết](/docs/images/{{locale}}/findings.webp)

[Mở Phát hiện](/function/findings "cta")

## Kiểm tra cấu trúc phát hiện và mức độ nghiêm trọng

Mỗi phát hiện lưu giữ:

- **Mức độ nghiêm trọng** — **Nghiêm trọng**, **Cao**, **Trung bình**, **Thấp** hoặc **Thông tin** (người vận hành có thể chỉnh sửa trước khi tạo báo cáo).
- **Nhóm lỗ hổng và mô tả** — phân loại kỹ thuật, mục tiêu bị ảnh hưởng, tác động và các bước tái hiện.
- **Lưu lượng liên quan và PoC** — đầu ra lệnh nguyên văn và các bản chụp bất biến của trao đổi HTTP đã ghi.

Chỉ những phát hiện bạn giữ lại mới xuất hiện trong báo cáo cuối cùng. Hãy loại bỏ dương tính giả hoặc chạy **Kiểm thử lại** để agent thực thi lại bằng chứng và đính kèm dữ liệu mới trong khi vẫn bảo toàn lịch sử.

## Liên kết bằng chứng đa lưu lượng

Mục **Lưu lượng liên quan** trên trang chi tiết phát hiện hỗ trợ chọn nhiều bản ghi xuyên trang, gán vai trò, ghi chú, sắp xếp thứ tự và gỡ liên kết. Bạn cũng có thể chọn nhiều bản ghi trên trang **Lưu lượng** và liên kết chúng tới một phát hiện hiện có trong một thao tác.

Mỗi trao đổi được liên kết mang một vai trò:

| Vai trò | Mục đích |
| --- | --- |
| `baseline` | Yêu cầu/phản hồi chuẩn thông thường để đối chiếu. |
| `proof` | Yêu cầu/phản hồi chứng minh trực tiếp lỗ hổng. |
| `verification` | Xác nhận bổ sung hoặc kiểm tra mức độ tác động. |
| `supporting` | Ngữ cảnh hỗ trợ (mặc định). |

Các bản chụp đã liên kết được lưu bất biến theo mã băm SHA-256 bên ngoài kho lưu lượng có thể dọn dẹp, vì vậy việc dọn dẹp lưu lượng định kỳ không bao giờ xóa bằng chứng phát hiện. Bằng chứng kế thừa từ nhiệm vụ cha ở chế độ chỉ đọc; hãy chỉnh sửa tại nhiệm vụ nguồn.

### Bật Agent Auto Traffic Binding

**Agent Auto Traffic Binding** (`agent_traffic_binding` trong `/api/settings`) được **tắt theo mặc định** trong **Quản trị → Cài đặt hệ thống**.

- Khi **tắt**, agent báo cáo không tìm kiếm lưu lượng thô hoặc tự động liên kết bản ghi; thao tác liên kết thủ công, đọc bản chụp đã lưu và xuất dữ liệu vẫn hoạt động bình thường.
- Khi **bật**, việc ghi nhận phát hiện sẽ kích hoạt agent báo cáo xác minh các bản ghi thực qua `traffic_search` / `traffic_get`, liên kết chúng bằng `bind_finding_traffic` và viết báo cáo theo `evidence_version` mới nhất.

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> Bật `agent_traffic_binding` làm tăng mức tiêu thụ token LLM vì agent báo cáo kiểm tra yêu cầu và phản hồi trước khi liên kết. Thay đổi có hiệu lực từ lượt chạy agent tiếp theo. Nếu liên kết, vai trò, ghi chú hoặc thứ tự thay đổi sau khi báo cáo đã được viết, báo cáo sẽ được gắn cờ cần cập nhật.

## Xác minh ngoại tuyến bằng chứng `md-zip` đã xuất

Khi bạn xuất phát hiện dưới dạng `md-zip`, ARTEX đóng gói `evidence/<finding_id>/<binding_id>/` cùng `manifest.json`, các tệp `.http` và `.bin`. Người nhận có thể xác minh tính toàn vẹn của tệp lưu trữ ngoại tuyến mà không cần phiên bản ARTEX đang chạy:

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## Phân loại cảnh báo CVE và GHSA

Khi một phát hiện trích dẫn định danh CVE hoặc GHSA, hãy xác minh thủ công khả năng áp dụng trước khi hoàn tất báo cáo:

1. Tra cứu chính xác định danh trên **NVD vulnerability search** (`nvd.nist.gov/vuln/search`) hoặc **GitHub Advisory Database** (`github.com/advisories`).
2. Đối chiếu sản phẩm bị ảnh hưởng, dải phiên bản và phiên bản đã vá của cảnh báo với phiên bản quan sát được trên mục tiêu.
3. Ghi lại định danh, URL cảnh báo, ngày cập nhật gần nhất và phiên bản đã cài đặt vào ghi chú rà soát. Nếu cảnh báo và phiên bản quan sát không khớp, hãy ghi nhận sự sai khác và tạm hoãn quyết định áp dụng cho đến khi được xác nhận.

> [!WARNING]
> Riêng một định danh CVE hoặc GHSA không bao giờ đủ chứng minh phiên bản đang cài đặt bị lỗ hổng. Chỉ dùng các định danh công khai khi tra cứu cơ sở dữ liệu công cộng — giữ nguyên tên máy chủ nội bộ, log và thông tin xác thực bên trong ARTEX.

## Hướng dẫn liên quan

- [Lưu lượng, HAR, so sánh danh tính và proxy](/help?topic=traffic-proxy) — kiểm tra và liên kết các trao đổi HTTP đã ghi.
- [Không gian làm việc và báo cáo](/help?topic=workspace-reports) — tạo và xuất sản phẩm bàn giao từ các phát hiện đã xác nhận.
- [Bảng thuật ngữ](/help?topic=glossary) — định nghĩa chuẩn về bằng chứng và nguồn gốc dữ liệu trong ARTEX.

<!-- en-sha: 98876a48 -->
