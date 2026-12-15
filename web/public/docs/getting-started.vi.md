# Chào mừng và lần truy cập đầu tiên

ARTEX là giao diện điều khiển kiểm thử xâm nhập tự hành vận hành bằng LLM, chạy các sandbox worker cô lập dưới cơ chế kiểm soát phạm vi và egress nghiêm ngặt. Hướng dẫn thực hành này đưa bạn qua lần đăng nhập đầu tiên và giới thiệu cách tổ chức giao diện điều khiển.

![Tổng quan Bảng điều khiển ARTEX](/docs/images/{{locale}}/dashboard.webp)

## 1. Lấy token thiết lập dùng một lần

Ở lần cài đặt mới, ARTEX tự sinh một **Token thiết lập** dùng một lần khi khởi động.

1. Mở URL ARTEX trên trình duyệt (với bản cài cục bộ là `http://localhost:8787`).
2. Đọc token thiết lập từ log máy chủ:

```bash
docker compose logs artex | grep "Setup token"
```

3. Nhập **tên đăng nhập**, **mật khẩu** và **Token thiết lập** trên màn hình thiết lập, sau đó đăng nhập.

> [!NOTE]
> Token thiết lập chỉ cần dùng một lần để tạo tài khoản người vận hành ban đầu. Các lần đăng nhập sau sử dụng tên đăng nhập và mật khẩu của bạn.

## 2. Làm quen sáu khu vực của giao diện điều khiển

Thanh bên trái nhóm ARTEX thành sáu khu vực vận hành:

- **Tổng quan** — [Bảng điều khiển](/dashboard) theo dõi trạng thái hệ thống trực tiếp và [Trò chuyện](/chat) điều hướng agent tương tác.
- **Chiến dịch** — [Nhiệm vụ](/function/tasks), [Phát hiện](/function/findings), [Tài sản](/function/assets), [Đồng bộ tài sản](/function/sync) và [Không gian làm việc](/function/workspace).
- **Bằng chứng** — [Lưu lượng](/function/traffic), [Trình duyệt](/function/browser), [Thực thi công cụ](/function/commands) và [Ghi LLM](/function/llm-records).
- **AI và công cụ** — [LLM](/system/llm), [Agent](/system/agents), [Skill](/system/skills), [Công cụ](/system/tools) và [MCP](/system/mcp).
- **Rào chắn an toàn** — [Quy tắc chặn](/system/intercept), [Chặn tài sản](/system/intercept/assets) và [Bản ghi phê duyệt](/system/intercept/approvals).
- **Quản trị** — [Thông báo](/system/notify), [Bot trò chuyện](/system/chat-bridge), [Log](/system/logs) và [Cài đặt hệ thống](/system/settings).

## 3. Hiểu ranh giới an toàn

Mỗi nhiệm vụ chạy bên trong một container worker cô lập và không có quyền truy cập Internet tự do. Mọi yêu cầu đi ra đều đi qua egress proxy có kiểm toán và chỉ cho phép kết nối tới các host nằm trong phạm vi đã phê duyệt của nhiệm vụ. Xem [Sandbox và kiểm soát egress](/help?topic=sandbox-egress) để hiểu cách cơ chế cô lập và cổng phạm vi hoạt động.

> [!WARNING]
> Chỉ chạy nhiệm vụ đối với các hệ thống bạn được ủy quyền kiểm thử rõ ràng. Luôn giới hạn phạm vi của mọi nhiệm vụ trong các tên miền, host và mạng đã được phê duyệt.

## Bước tiếp theo

1. Kết nối nhà cung cấp mô hình trong [Cấu hình LLM đầu tiên của bạn](/help?topic=quick-setup-llm).
2. Khởi chạy và hoàn tất một chiến dịch trong [Chạy nhiệm vụ đầu tiên của bạn](/help?topic=first-engagement).

[Mở Bảng điều khiển](/dashboard "cta")

<!-- en-sha: cff0b0f4 -->
