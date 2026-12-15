# Skill

Duyệt, cài đặt, biên soạn và gắn các playbook `SKILL.md` có thể tái sử dụng trong **Hệ thống → Skill** để chuẩn hóa phương pháp luận của agent xuyên suốt các chiến dịch.

![Thư viện Skill](/docs/images/{{locale}}/skills.webp)

[Mở Skill](/system/skills "cta")

## Cách skill hoạt động

ARTEX tuân theo đặc tả `agentskills.io`: mỗi skill là một thư mục chứa tệp `SKILL.md` (frontmatter YAML + hướng dẫn Markdown) cùng các kịch bản hoặc tệp tham chiếu hỗ trợ tùy chọn.

- **Hiển thị theo từng agent** — Một skill chỉ khả dụng cho các agent được cấp quyền hiển thị tường minh (từ **Hệ thống → Skill** hoặc trong [Agent và Dreamer](/help?topic=agents-dreamer)).
- **Tiết lộ theo nhu cầu** — Agent chỉ thấy tên và mô tả skill trước, và chỉ tải toàn bộ nội dung `SKILL.md` khi nhiệm vụ khớp ngữ cảnh.
- **Mở khóa công cụ MCP trễ** — Nếu một skill được ghép với máy chủ MCP, các công cụ của máy chủ đó chỉ được tiết lộ và mở khóa khi skill được tải, giúp danh mục công cụ cơ bản luôn gọn nhẹ.

> [!TIP]
> Giữ mỗi skill tập trung vào một phương pháp luận duy nhất (như `ghidra`, `api-recon` hoặc `finding-evidence`). Các playbook ngắn gọn, cụ thể giúp giảm phình ngữ cảnh và cải thiện mức độ tuân thủ trên các mô hình nhỏ hơn.

## Tạo hoặc tải lên một skill

1. Mở **Hệ thống → Skill**.
2. Chọn một trong hai cách tạo:
   - **Tạo skill** — Soạn tên skill, mô tả và Markdown `SKILL.md` trực tiếp trong trình chỉnh sửa.
   - **Tải lên gói lưu trữ** — Tải lên tệp nén `.zip` chứa `SKILL.md` (và các tệp hỗ trợ trong cùng thư mục). Nếu đã tồn tại skill cùng tên, xác nhận có ghi đè hay không.
3. Chọn các agent được phép thấy skill sau khi tạo.

### Cấu trúc `SKILL.md` tối thiểu

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# API authorization verification

1. Capture a baseline request for a low-privilege user and record the resource ID.
2. Replay the request with a second identity and compare status codes and response bodies.
3. Confirm the finding with bound HTTP traffic before calling `report_finding`.
```

> [!IMPORTANT]
> Hãy viết trường `description` như một điều kiện kích hoạt rõ ràng ("skill này làm gì và khi nào cần dùng"). Các agent dựa vào đoạn văn bản này để quyết định có tải skill hay không.

## Quản lý hiển thị và kiểm toán mức sử dụng

- **Cấp hoặc thu hồi quyền hiển thị** — Chọn bất kỳ skill nào trong thư viện để bật/tắt agent nào có thể tải nó.
- **Tổng quan thư viện skill** — Theo dõi **Tổng số skill** và **Skill chưa sử dụng** để loại bỏ các playbook mà agent không bao giờ gọi hoặc có mô tả quá mơ hồ không đủ kích hoạt.
- **Xóa** — Xóa một skill sẽ gỡ nó khỏi thư viện ngay lập tức; các phiên đang chạy vẫn giữ nội dung đã nạp vào ngữ cảnh.
- **Rào chắn phê duyệt** — Ngay cả ở chế độ Turbo, các thay đổi bền vững đối với skill do agent khởi tạo vẫn yêu cầu phê duyệt tường minh từ người vận hành. Xem [Quy tắc chặn](/help?topic=interception-rules) để biết chi tiết.

<!-- en-sha: 87eae213 -->
