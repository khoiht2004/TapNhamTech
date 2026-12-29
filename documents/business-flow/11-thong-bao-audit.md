# BF-11: Thông báo admin và nhật ký thao tác

**Code:** `backend/src/modules/notification`, `backend/src/modules/admin/notifications`, `backend/src/modules/audit`, `backend/src/modules/admin/audit-logs`, `backend/src/middlewares/request/request-context.ts`
**Giao diện:** chuông trên thanh trên khu admin (`frontend/src/components/admin/notifications`), `/admin/audit-logs` (chỉ ADMIN).

## 1. Thông báo (chuông)

Không dùng socket: frontend hỏi server định kỳ (polling).

| Loại | Khi nào | Ai thấy | Bấm vào mở |
|---|---|---|---|
| `ORDER_CREATED` | Khách đặt đơn thành công | ADMIN + STAFF | `/admin/orders?order=<id>` (mở sẵn sheet đơn) |
| `ORDER_CANCELLED_BY_CUSTOMER` | Khách tự hủy đơn | ADMIN + STAFF | như trên |
| `LOW_STOCK` | Sau đặt đơn / sửa sản phẩm, tồn một biến thể ≤ 5 | ADMIN + STAFF | `/admin/products/<id>` |
| `JOB_FAILED` | Job lỗi hẳn sau 5 lần thử (BF-10) | Chỉ ADMIN | `/admin/queues?status=failed` |

```mermaid
sequenceDiagram
  participant K as Khách
  participant API
  participant DB
  participant FE as Chuông admin
  K->>API: Đặt đơn
  API->>DB: Tạo đơn + notification (cùng transaction)
  loop Theo khung giờ
    FE->>API: GET /admin/notifications/unread
    API-->>FE: {count, latest}
  end
  FE->>FE: latest.id mới hơn lần trước → toast 8s (chỉ ORDER_CREATED), tải lại danh sách đơn
```

**Quy tắc**
- Thông báo tạo trong cùng transaction với thao tác gốc: đặt đơn lỗi thì không có thông báo.
- `LOW_STOCK` mỗi biến thể tối đa 1 lần / ngày (giờ VN).
- Đã đọc lưu theo từng người (`notification_reads`): A đọc không làm B mất chấm đỏ.
- Chu kỳ hỏi (`frontend/src/config/notification-poll.ts`, dùng `usePollInterval`): 7h–12h 30 giây, 12h–17h 60 giây, 17h–23h 120 giây, 23h–7h không tự hỏi (vẫn hỏi khi mở trang / bấm chuông). Tab ẩn thì không hỏi.
- Cron xóa thông báo cũ hơn 90 ngày (BF-10).

**API** (ADMIN + STAFF): `GET /admin/notifications` (cursor, 20/lần), `GET /admin/notifications/unread`, `POST /admin/notifications/:id/read`, `POST /admin/notifications/read-all`.

## 2. Nhật ký thao tác (audit log)

Chỉ ghi các thao tác cần truy vết, kèm người làm, IP, trình duyệt và các trường thay đổi (trước → sau).

| Nhóm | Action |
|---|---|
| Đơn hàng | `order.status_changed` |
| Sản phẩm | `product.created`, `product.updated`, `product.status_changed`, `product.hidden` |
| Khuyến mãi | `coupon.created/updated/enabled/disabled`, `flash_sale.created/updated/enabled/paused` |
| Người dùng | `user.created`, `user.role_changed`, `user.locked`, `user.unlocked` |
| Cửa hàng | `store.info_updated`, `store.created/updated/hidden/shown` |
| Đăng nhập | `auth.admin_login`, `auth.login_failed` (tài khoản ADMIN/STAFF), `auth.password_changed` |
| Hàng đợi | `queue.retried`, `queue.cancelled` |

**Quy tắc**
- Ghi trong cùng transaction với thao tác: thao tác rollback thì không có log.
- Người làm, IP, user agent lấy tự động từ request context (AsyncLocalStorage), service không phải truyền tay.
- Không sửa, không xóa log từ giao diện.
- Trang `/admin/audit-logs`: tìm theo nội dung / mã đối tượng, lọc nhóm hành động, khoảng ngày (DatePicker), phân trang, sheet xem chi tiết thay đổi.

**API** (chỉ ADMIN): `GET /admin/audit-logs` (lọc `group`, `user`, `from`, `to`, `search`, phân trang).

## Cần kiểm tra
- [ ] Đặt đơn: admin và staff đều có chuông + toast; đặt đơn lỗi thì không có thông báo.
- [ ] Bấm thông báo đơn: mở đúng sheet đơn, thông báo thành đã đọc (chỉ với người bấm).
- [ ] Tồn xuống ≤ 5: có LOW_STOCK, cùng ngày không lặp lại.
- [ ] STAFF không thấy JOB_FAILED; STAFF/CUSTOMER gọi API audit-logs, queues → 403.
- [ ] Đổi trạng thái đơn, khóa user, sửa coupon: có dòng audit đúng người, đúng thay đổi.
- [ ] Ngoài 7h–23h chuông không tự gọi API.
