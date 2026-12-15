# Cấu hình LLM đầu tiên của bạn

ARTEX cần tối thiểu một hồ sơ LLM khỏe mạnh trước khi planner hoặc worker có thể khởi chạy. Hướng dẫn thực hành này giúp bạn kết nối một nhà cung cấp và xác minh bằng kiểm tra trực tiếp.

![Màn hình hồ sơ LLM](/docs/images/{{locale}}/llm.webp)

## 1. Mở màn hình cấu hình LLM

Đi tới **AI và công cụ → LLM** ([Mở LLM](/system/llm "cta")) và tạo một hồ sơ mới.

## 2. Điền thông tin nhà cung cấp

Chọn **Định dạng** khớp với nhà cung cấp của bạn rồi nhập endpoint, tên mô hình và thông tin xác thực:

| Nhà cung cấp | Định dạng | Ví dụ Base URL | Ví dụ Mô hình |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / tương thích | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| Ollama cục bộ | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

Với phiên bản Ollama cục bộ có thể truy cập từ Docker, hãy xác minh endpoint từ máy chủ host trước khi lưu:

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> Chạy mô hình cục bộ (Ollama, vLLM hoặc `llama-server`) đòi hỏi cửa sổ ngữ cảnh đủ lớn và kết nối mạng thông suốt từ container ARTEX. Nếu hồ sơ cục bộ kết nối được nhưng bị treo trong lúc chạy nhiệm vụ, hãy xem [Hồ sơ LLM và mô hình cục bộ](/help?topic=llm-profiles).

## 3. Lưu, kiểm tra và đặt làm mặc định

1. Nhấn **Lưu** để lưu hồ sơ.
2. Chạy kiểm tra kết nối trên hồ sơ và xác nhận huy hiệu trạng thái chuyển sang **Khỏe mạnh (Healthy)**.
3. Nhấn **Đặt làm đang dùng** để các nhiệm vụ mới và phiên trò chuyện dùng hồ sơ này theo mặc định.

> [!IMPORTANT]
> Hồ sơ không khỏe mạnh hoặc thiếu API key là nguyên nhân phổ biến nhất khiến nhiệm vụ đứng yên sau khi tạo. Hãy xác nhận huy hiệu hiển thị **Khỏe mạnh (Healthy)** trước khi bắt đầu chiến dịch.

## Bước tiếp theo

- Sẵn sàng kiểm thử mục tiêu? Tiếp tục tới [Chạy nhiệm vụ đầu tiên của bạn](/help?topic=first-engagement).
- Cần nhóm failover, liên kết mô hình theo từng agent hoặc tinh chỉnh mô hình cục bộ? Đọc [Hồ sơ LLM và mô hình cục bộ](/help?topic=llm-profiles).
- Kiểm tra kết nối thất bại? Xem [Khắc phục sự cố](/help?topic=troubleshooting).

<!-- en-sha: 3d2196d4 -->
