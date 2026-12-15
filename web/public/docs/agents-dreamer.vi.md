# Agent và Dreamer

Tùy chỉnh vai trò planner và worker, liên kết mô hình, công cụ, skill và máy chủ MCP trong **Hệ thống → Agent**, và tùy chọn bật chế độ tổng hợp nền **Dreamer** cho từng nhiệm vụ.

![Cấu hình Agent](/docs/images/{{locale}}/agents.webp)

[Mở Agent](/system/agents "cta")

## Cấu hình agent

Mỗi mục agent trong **Hệ thống → Agent** kiểm soát một vai trò riêng biệt trong đợt kiểm thử (như planner, worker hoặc các agent chuyên biệt):

1. Chọn một agent từ **Danh sách Agent** hoặc tạo mới.
2. **Liên kết mô hình** — Để ở chế độ **Theo hồ sơ đang dùng** để kế thừa hồ sơ LLM của nhiệm vụ hoặc toàn cục, hoặc ghim một hồ sơ riêng từ [Hồ sơ LLM và mô hình cục bộ](/help?topic=llm-profiles).
3. **Khả năng hiển thị công cụ tích hợp, Skill và MCP** — Chọn các công cụ tích hợp, [Skill](/help?topic=skills) và [Máy chủ MCP](/help?topic=mcp) mà agent này được phép thấy. Các công cụ gắn với một skill sẽ vẫn ẩn cho đến khi skill đó được tải.
4. **System prompt và chính sách phê duyệt** — Điều chỉnh hướng dẫn vai trò và chọn cách các lệnh gọi công cụ tương tác với [Quy tắc chặn](/help?topic=interception-rules) và phê duyệt của con người.

> [!NOTE]
> Các thay đổi về mô hình và khả năng hiển thị sẽ có hiệu lực ở các lượt chạy và phiên mới. Các worker đang chạy vẫn giữ bản chụp cấu hình lúc khởi chạy.

## Tổng hợp nền Dreamer

**Dreamer** là một lượt chạy nền tùy chọn theo từng nhiệm vụ, giúp rà soát hoạt động gần đây của nhiệm vụ và đưa các quan sát bị bỏ sót hoặc manh mối cần theo dõi vào đồ thị khám phá của nhiệm vụ. Tính năng này **tắt theo mặc định**.

### Cách Dreamer hoạt động

- **Nhịp độ và giới hạn** — Một worker tuần tự trên mỗi máy chủ kiểm tra mỗi phút một lần đối với các nhiệm vụ đã bắt đầu, đang chạy, không tạm dừng và không nằm trong hàng đợi. Cơ chế lease của PostgreSQL ngăn chặn xử lý trùng lặp giữa các máy chủ. Mỗi nhiệm vụ chờ tối thiểu **5 phút** giữa các lượt chạy, với giới hạn tối đa **48 lượt thử mỗi ngày theo cơ sở dữ liệu** (khởi động lại hoặc bật/tắt công tắc không đặt lại hạn mức ngày).
- **Đầu vào có giới hạn và đã làm sạch** — Mỗi lượt đọc tối đa **20** bản ghi hoạt động chưa xử lý và tối đa **4** dữ kiện gần đây, loại bỏ thông tin xác thực nhiệm vụ đã lưu và các mẫu bí mật phổ biến trước khi gọi mô hình. Lỗi đọc thông tin xác thực sẽ fail-closed.
- **Không dùng công cụ, sổ cái tách biệt** — Dreamer gửi một yêu cầu completion đơn không công cụ (thời hạn 2 phút, yêu cầu đầu ra 4096 token) sử dụng hồ sơ LLM đã lưu của nhiệm vụ (hoặc hồ sơ toàn cục khi nhiệm vụ chưa thiết lập) và không tự động failover. Mức tiêu thụ token được theo dõi trong một sổ cái Dreamer riêng.
- **Ghi ngược ứng viên** — Khi một lô được xuất bản, mỗi ứng viên được đưa nguyên tử vào đồ thị khám phá với `origin: dreamer` và độ ưu tiên `5`:

| Loại ứng viên | Ghi ngược trong đồ thị khám phá |
| --- | --- |
| `candidate_fact` | Nút dữ kiện (`inferred` / `unverified`) mang theo trích dẫn bằng chứng |
| `relation` | Nút dữ kiện liên kết `from_fact_id` và `to_fact_id` |
| `advice` | Nút ý định mở trỏ về dữ kiện gốc của nhiệm vụ |

> [!WARNING]
> Bật Dreamer cho phép tính năng này thêm các dữ kiện chưa xác minh và ý định mở vào nhiệm vụ **mà không cần phê duyệt từng ứng viên**. Các nút này xuất hiện trong `graph_overview` và `list_facts` và có thể định hướng các bước tiếp theo của planner và worker.

### Bật hoặc tắt Dreamer trên một nhiệm vụ

Mở một nhiệm vụ trong [Nhiệm vụ](/function/tasks "cta") và chuyển sang tab Dreamer của nhiệm vụ đó:

1. Bật công tắc **Enable Dreamer for this task** và lưu. Việc mở tab chỉ đọc trạng thái hiện tại.
2. Nhấn **Tải lại** bất cứ lúc nào để làm mới số lượt thử trong ngày, tổng token (`input` / `output`), thời điểm hoàn tất gần nhất và các lô ứng viên.
3. Tắt công tắc và lưu để dừng các bổ sung mới. Tắt Dreamer sẽ vô hiệu hóa lease đang hoạt động và giữ nguyên các ứng viên, dữ kiện và ý định hiện có.

Cài đặt Dreamer cũng cung cấp một REST endpoint có xác thực sử dụng cơ chế đồng thời lạc quan (`revision`):

```bash
# Read current setting and revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Enable Dreamer using the revision returned above
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

Một `revision` cũ sẽ trả về HTTP `409` để các chỉnh sửa đồng thời không bao giờ ghi đè lẫn nhau một cách âm thầm. Tạm dừng hoặc dừng nhiệm vụ sẽ hủy mọi lượt Dreamer đang chạy.

<!-- en-sha: 3aa003ba -->
