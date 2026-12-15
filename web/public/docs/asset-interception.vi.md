# Chặn tài sản

Chặn tài sản duy trì một **danh sách chặn toàn cục** gồm các tên miền, địa chỉ IP, URL và mạng CIDR mà ARTEX tuyệt đối không được chạm tới, bất kể cấu hình phạm vi của bất kỳ nhiệm vụ nào.

![Giao diện Chặn tài sản](/docs/images/{{locale}}/intercept-assets.webp)

[Mở Chặn tài sản](/system/intercept/assets "cta") [Mở Quy tắc chặn](/system/intercept "cta")

## Sự khác biệt giữa Chặn tài sản và phạm vi nhiệm vụ

- **Phạm vi nhiệm vụ** xác định những gì một đợt kiểm thử được ủy quyền kiểm tra cho riêng một nhiệm vụ.
- **Chặn tài sản** là lớp từ chối toàn cục được thực thi trên **mọi nhiệm vụ** và không thể bị agent hay phạm vi nhiệm vụ rộng vượt qua.
- **Quy tắc chặn** kiểm soát *cách* công cụ và lệnh thực thi (cho phép, chặn hoặc hỏi), trong khi chặn tài sản kiểm soát *nơi* các thao tác bị cấm.

> [!IMPORTANT]
> ARTEX đi kèm các quy tắc khớp mờ **Tích hợp sẵn** chặn tên miền chính phủ (`.gov`, `.gov.cn`) và giáo dục (`.edu`, `.edu.cn`). Hãy giữ chúng luôn bật trừ khi bạn có văn bản ủy quyền rõ ràng cho các môi trường đó.

## Các kiểu khớp được hỗ trợ

| Nhóm | Kiểu khớp | Mẫu ví dụ | Hành vi |
| --- | --- | --- | --- |
| Khớp chính xác | **Domain (exact)** | `prod.example.com` | Chỉ chặn đúng tên máy chủ khớp chính xác. |
| Khớp chính xác | **IP (exact)** | `203.0.113.10` | Chặn một địa chỉ IPv4 hoặc IPv6 đơn lẻ. |
| Khớp chính xác | **URL (exact)** | `https://example.com/billing` | Chặn đúng URL khớp chính xác. |
| Khớp chính xác | **Domain (suffix)** | `payments.example.com` | Chặn tên miền và toàn bộ tên miền con của nó. |
| Khớp mờ | **Domain (fuzzy)** | `.gov.cn` | Chặn bất kỳ tên miền nào chứa chuỗi con này. |
| Khớp mờ | **IP (fuzzy)** | `203.0.113.` | Chặn bất kỳ địa chỉ IP nào khớp chuỗi con này. |
| Khớp mờ | **URL (fuzzy)** | `/admin` | Chặn bất kỳ URL nào chứa đường dẫn hoặc chuỗi con này. |
| CIDR | **CIDR network** | `10.0.0.0/8` | Chặn mọi địa chỉ IP nằm trong dải CIDR. |

## Tạo quy tắc chặn tài sản

1. Mở **Hệ thống → Chặn tài sản** và nhấn **Tạo quy tắc**.
2. Chọn **Kiểu khớp** (chính xác, hậu tố, mờ hoặc CIDR).
3. Nhập **Nội dung khớp** (đối với quy tắc CIDR, dùng ký hiệu tiền tố chuẩn như `192.168.0.0/16`).
4. Thêm **Ghi chú** giải thích lý do tài sản được bảo vệ (ví dụ: `Production payment gateway — out of bounds`).
5. Đảm bảo quy tắc ở trạng thái **Bật** và lưu lại.

Ví dụ cấu hình bảo vệ dải mạng quản trị nội bộ và các endpoint sản xuất:

```text
CIDR network:    10.20.0.0/16
Domain (suffix): prod.corp.example
URL (fuzzy):     /internal/billing
```

## Quản lý các quy tắc hiện có

- **Bật/Tắt**: dùng công tắc trên từng dòng để tạm tắt hoặc bật lại quy tắc mà không cần xóa.
- **Chỉnh sửa**: nhấn biểu tượng bút chì để điều chỉnh mẫu, kiểu khớp hoặc ghi chú.
- **Xóa**: nhấn biểu tượng thùng rác để xóa vĩnh viễn quy tắc.

> [!TIP]
> Ưu tiên dùng **Domain (suffix)** và **CIDR network** thay vì các quy tắc khớp mờ quá rộng khi bảo vệ môi trường sản xuất để tránh vô tình chặn nhầm các mục tiêu staging không liên quan.

## Bước tiếp theo

- Kết hợp chặn tài sản với chính sách lệnh trong [Quy tắc chặn](/help?topic=interception-rules).
- Xem các host đã phát hiện và danh mục trong [Tài sản và đồng bộ](/help?topic=assets).
- Cấu hình ranh giới cho từng đợt kiểm thử trong [Nhiệm vụ](/help?topic=tasks).

<!-- en-sha: d649739a -->
