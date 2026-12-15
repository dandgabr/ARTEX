# Bảng thuật ngữ

Thuật ngữ chuẩn của ARTEX. Khi nhãn giao diện hoặc tài liệu khác có sự khác biệt, tài liệu tham khảo này là nguồn chuẩn duy nhất.

## Kiến trúc cốt lõi và agent

| Thuật ngữ | Định nghĩa |
| --- | --- |
| **Nhiệm vụ (Task)** | Một chiến dịch kiểm thử xâm nhập được ủy quyền kết hợp phạm vi, các mục tiêu có thể xác minh tùy chọn, các ràng buộc và các agent thực thi. |
| **Planner** | Agent phân tích bề mặt tấn công đã phát hiện, quyết định cần kiểm thử gì tiếp theo và sắp xếp các **ý định (intent)** cho worker. |
| **Worker** | Agent thực thi cô lập chạy bên trong container sandbox, thực hiện từng ý định đã lên kế hoạch một. |
| **Mainagent** | Agent điều phối bên trong nhiệm vụ, làm trung gian cho tin nhắn trò chuyện của người vận hành và giám sát quá trình thực thi. |
| **Ý định (Intent)** | Một đơn vị công việc rời rạc đã lên kế hoạch do Planner tạo ra và giao cho Worker. |
| **Dreamer** | Agent phản tư chạy nền, rà soát các quỹ đạo đã hoàn thành và rút ra bài học tái sử dụng cùng cải tiến phương pháp luận qua các lượt chạy. |
| **Skill** | Playbook hướng dẫn tái sử dụng (`skills/<name>/SKILL.md`) được agent tải để chuẩn hóa phương pháp kiểm thử cho công nghệ hoặc nhóm lỗ hổng cụ thể. |
| **MCP** | Model Context Protocol — giao thức mở mà ARTEX sử dụng để vừa kết nối máy chủ công cụ bên ngoài tới agent vừa mở khả năng của ARTEX cho IDE bên ngoài qua `artex-mcp-server`. |

## Rào chắn an toàn, phạm vi và quản trị

| Thuật ngữ | Định nghĩa |
| --- | --- |
| **Phạm vi (Scope)** | Tập hợp được ủy quyền gồm tên miền, host, URL và mạng CIDR mà agent được phép kiểm thử cho một nhiệm vụ, kèm các loại trừ rõ ràng. |
| **Cổng mục tiêu (Target Gate)** | Điểm kiểm tra cấp phép được thực thi trước khi worker liên hệ một mục tiêu hoặc mở rộng ngoài ranh giới phê duyệt trước, có thể yêu cầu xác nhận từ người vận hành. |
| **Quy tắc chặn (Interception Rule)** | Quy tắc chính sách có độ ưu tiên (`Allow`, `Block` hoặc `Ask`) khớp theo tên công cụ, JSON `tool_input`, biểu thức chính quy Go RE2 hoặc tiền tố `argv` của Bash trước khi thực thi. |
| **Bản ghi phê duyệt (Approval Record)** | Mục hàng đợi và log quyết định có thể kiểm toán được tạo ra bất cứ khi nào Quy tắc chặn, mô hình thẩm định dự phòng hoặc Cổng mục tiêu đánh giá hay tạm dừng một hành động. |
| **Egress Proxy** | Bộ trung gian mạng đi ra có kiểm toán, thực thi danh sách cho phép phạm vi đối với worker trong sandbox và tùy chọn nối tiếp tới proxy toàn cục thượng nguồn đã cấu hình. |
| **Sandbox** | Lớp bao cô lập container (`ARTEX_SANDBOX=required`) giới hạn phạm vi thực thi của worker và ngăn chặn truy cập mạng trực tiếp không qua trung gian. |
| **Hồ sơ độ ồn (Noise profile)** | Cấu hình kiểm soát mức độ mạnh mẽ hay kín đáo của hoạt động quét và rà soát tự động. |

## Bằng chứng, lưu lượng và báo cáo

| Thuật ngữ | Định nghĩa |
| --- | --- |
| **Phát hiện (Finding)** | Lỗ hổng hoặc điểm yếu bảo mật đã xác nhận, có bằng chứng kèm theo, được ghi nhận trong nhiệm vụ và phân loại theo mức độ nghiêm trọng cùng nhóm lỗ hổng. |
| **Bằng chứng (Evidence)** | Chứng cứ nguyên văn, có thể xác minh — như trao đổi yêu cầu/phản hồi HTTP đã ghi hoặc đầu ra công cụ đã lưu — được liên kết với Phát hiện hoặc dữ kiện. |
| **Nguồn gốc (Provenance)** | Chuỗi có thể xác minh liên kết một Phát hiện, dữ kiện hoặc chứng minh mục tiêu ngược về đúng lượt thực thi công cụ nguồn, bản ghi lưu lượng đã thu và lượt chạy agent. |
| **Kiểm thử lại (Retest)** | Thực thi lại bằng chứng của một Phát hiện trên mục tiêu để thu thập chứng cứ mới và xác minh xem việc khắc phục đã thành công hay chưa. |
| **HAR** | HTTP Archive (HAR 1.2) — định dạng JSON chuẩn được xuất từ **Vận hành → Lưu lượng**, chứa các yêu cầu HTTP, phản hồi, tiêu đề và thông số thời gian đã ghi. |
| **Tamper Hook** | Hook biến đổi HTTP trực tiếp chỉ dành cho người vận hành (`ARTEX_TAMPER_HOOKS_ENABLED`), sửa đổi yêu cầu hoặc phản hồi đi qua proxy ghi lưu lượng bằng mã lệnh. |
| **Báo cáo (Report)** | Tài liệu bàn giao được tạo từ các phát hiện đã xác nhận và bằng chứng liên kết; bị đánh dấu **Cũ (Stale)** mỗi khi bằng chứng nền tảng thay đổi sau khi tạo. |

## Chủ đề liên quan

- Bắt đầu chiến dịch đầu tiên trong [Chào mừng và lần truy cập đầu tiên](/help?topic=getting-started).
- Tìm hiểu cách nhiệm vụ, phạm vi và vòng đời hoạt động trong [Nhiệm vụ](/help?topic=tasks).
- Nắm vững liên kết bằng chứng và kiểm thử lại trong [Phát hiện](/help?topic=findings).

<!-- en-sha: 33ca22bb -->
