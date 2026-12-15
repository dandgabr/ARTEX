# Máy chủ MCP và tích hợp

ARTEX tham gia giao thức Model Context Protocol (MCP) theo hai chiều: **tiêu thụ máy chủ MCP bên ngoài** bên trong các agent ARTEX qua **Hệ thống → MCP**, và **mở chính ARTEX** cho các IDE cùng client MCP bên ngoài qua `artex-mcp-server`.

![Cấu hình máy chủ MCP](/docs/images/{{locale}}/mcp.webp)

[Mở MCP](/system/mcp "cta")

## 1. Tiêu thụ máy chủ MCP trong agent ARTEX (`/system/mcp`)

Sử dụng **Hệ thống → MCP** để đăng ký máy chủ công cụ bên ngoài và cấp quyền hiển thị cho từng agent.

### Máy chủ HTTP / SSE từ xa

1. Mở **Hệ thống → MCP** và nhấn **Thêm máy chủ MCP**.
2. Chọn giao thức truyền tải HTTP/SSE, nhập endpoint Streamable HTTP riêng của máy chủ và cấu hình Bearer token (nếu có) qua các trường bí mật của ARTEX.
3. Nhấn **Làm mới** để khám phá công cụ, sau đó gắn máy chủ với các agent mục tiêu (hoặc đính kèm vào một [Skill](/help?topic=skills) để công cụ chỉ mở khóa khi skill đó được tải).

> [!WARNING]
> Các đích MCP loopback bị chặn theo mặc định. Đặt `ARTEX_MCP_ALLOW_LOCAL=1` sẽ bật truy cập loopback cho **tất cả** kết nối MCP của bảng điều khiển — chỉ bật khi bạn thực sự có chủ đích.

### Container stdio MCP theo phạm vi nhiệm vụ (`ARTEX_SANDBOX=required`)

Khi `ARTEX_SANDBOX=required` đang bật, ARTEX không chạy máy chủ stdio MCP cục bộ trên bảng điều khiển. Thay vào đó, mỗi máy chủ stdio MCP chạy trong một **container Docker riêng theo từng nhiệm vụ và tên MCP**, chịu sự kiểm soát của tệp `mcp-profiles.json` do quản trị viên sở hữu và gắn ở chế độ chỉ đọc vào `artex-runner`.

1. Xây dựng hoặc kéo image MCP trên Docker engine của runner (runner không bao giờ tự kéo image tùy ý theo yêu cầu).
2. Tạo tệp hồ sơ do quản trị viên sở hữu nằm ngoài mọi không gian làm việc nhiệm vụ, ví dụ `/srv/artex/mcp-profiles.json`:

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. Gắn tệp ở chế độ chỉ đọc vào `artex-runner` và đặt `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json`, sau đó tạo lại runner.
4. Trong **Hệ thống → MCP**, đăng ký một máy chủ stdio với **cùng tên** (`rea`) và gắn cho các agent mong muốn.

Các quy tắc thực thi chính đối với container stdio MCP:

- **Hồ sơ runner có quyền quyết định cao nhất** — Trong chế độ sandbox, các trường `image`, `command`, `args`, `env` và `memory_mib` trong hồ sơ runner ghi đè giá trị lưu trong biểu mẫu giao diện; nhiệm vụ và LLM không thể tiêm tùy chọn hay image Docker.
- **Dùng chung không gian làm việc nhiệm vụ, mạng cô lập** — Cả container Bash và MCP đều thấy thư mục nhiệm vụ tại `/workspace` (rootfs chỉ đọc, uid/gid `10001`, giới hạn 2 CPU / 256 PID) và chỉ tham gia mạng nội bộ của nhiệm vụ phía sau egress proxy theo phạm vi.
- **Không cho phép biến môi trường bí mật** — Trường `env` của hồ sơ từ chối các tên kiểu thông tin xác thực (`*_KEY`, `*_TOKEN`, `*_PASSWORD`, `*_SECRET`).
- **Khám phá gắn với nhiệm vụ** — Nút **Làm mới** toàn cục không thể khám phá công cụ khi chưa có nhiệm vụ; công cụ được khám phá ở lần chạy nhiệm vụ đầu tiên. Tạm dừng hoặc xóa nhiệm vụ sẽ gỡ toàn bộ container MCP của nó.

## 2. Mở ARTEX cho IDE (`artex-mcp-server`)

Nhị phân `artex-mcp-server` cung cấp một phiên bản ARTEX đang chạy qua MCP JSON-RPC 2.0 `stdio` để các IDE và client MCP bên ngoài có thể kiểm tra nhiệm vụ, độ bao phủ, phát hiện, trạng thái egress và báo cáo, hoặc khởi chạy nhiệm vụ và kiểm thử lại phát hiện thông qua HTTP API có xác thực của ARTEX.

### Biên dịch và cấu hình

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

Cấu hình client MCP của bạn với hai biến môi trường:

| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `ARTEX_URL` | Có | URL gốc `http://` hoặc `https://` của ARTEX (vd: `http://127.0.0.1:8787`). Thông tin xác thực nhúng trong URL sẽ bị từ chối. |
| `ARTEX_TOKEN` | Khuyến nghị | Bearer JWT của người vận hành gửi trong `Authorization: Bearer <token>`. Không bao giờ bị ghi log hay lặp lại trong thông báo lỗi. |

Ví dụ cấu hình client MCP:

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<operator-jwt>"
      }
    }
  }
}
```

### Công cụ được cung cấp và ranh giới bảo mật

- **Công cụ chỉ đọc** — `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`.
- **Thao tác người vận hành** — `artex_create_task`, `artex_start_finding_retest`.
- **Rào chắn cứng** — Phê duyệt cổng mục tiêu và chặn lệnh **không bao giờ** được mở qua MCP (chúng luôn chỉ dành cho con người trên giao diện Web). Chuyển hướng HTTP bị từ chối để tránh rò rỉ Bearer token, `task_id`/`finding_id` phải là số nguyên dương và kích thước payload bị giới hạn (1 MiB đầu vào JSON-RPC, 512 KiB phản hồi HTTP).

Xem [Sandbox và kiểm soát egress](/help?topic=sandbox-egress) để biết cách container MCP kế thừa chính sách egress của nhiệm vụ.

<!-- en-sha: e48cef8f -->
