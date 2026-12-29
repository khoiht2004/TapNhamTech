# BF-10: Tác vụ nền

**Code:** `backend/src/jobs` (hàng đợi trong DB), `backend/src/worker.ts`, `backend/src/scheduler.ts`, `backend/src/schedules`, `backend/src/modules/admin/queues`
**Tiến trình:** `npm run dev` chạy cùng lúc 3 tiến trình: `api`, `worker`, `cron`. Chỉ chạy API thì job nằm chờ, không được xử lý.
**Giao diện:** `/admin/queues` (chỉ ADMIN).

## Các job
| Job | Ai đẩy vào | Việc làm |
|---|---|---|
| `sendVerificationEmail` | Đăng ký, gửi lại OTP | Mail mã OTP xác thực |
| `sendPasswordChangeEmail` | Đổi mật khẩu | Mail báo đã đổi mật khẩu |
| `sendOrderStatusEmail` | Admin chuyển đơn sang SHIPPING hoặc DELIVERED | Mail báo khách "đang giao" / "đã hoàn thành" (mã đơn, tổng tiền, các món) |

Job đổi trạng thái đơn được đẩy **trong cùng transaction**: đổi trạng thái lỗi thì không có job.

## Sơ đồ
```mermaid
flowchart LR
  API[API] -->|queueService.push| Q[(Bảng queues)]
  Q --> W[Worker lấy job<br/>run_at ≤ now, attempts + 1]
  W --> H{Handler}
  H -- OK --> DONE([completed])
  H -- Lỗi, attempts < 5 --> RT[pending, run_at = now + 1/5/15/30/60 phút]
  RT --> Q
  H -- Lỗi lần 5 --> F([failed])
  F --> AL[Chuông JOB_FAILED + mail tới mọi ADMIN đang hoạt động]
  AD[Admin /admin/queues] -->|Thử lại: failed → pending, attempts = 0| Q
  AD -->|Hủy: pending/failed → cancelled| X([cancelled])
  C[Scheduler] --> C1[01:00 dọn token hết hạn]
  C --> C2[01:30 dọn queue]
  C --> C3[02:00 dọn thông báo > 90 ngày]
```

## Thử lại tự động
- Tối đa **5 lần** (`MAX_ATTEMPTS`). Khoảng chờ trước lần kế: 1, 5, 15, 30, 60 phút (`RETRY_DELAYS_MIN`).
- Worker lấy job bằng UPDATE có điều kiện nên 2 worker không lấy trùng một job.
- Lỗi hẳn sau lần 5: tạo thông báo chuông `JOB_FAILED` (chỉ ADMIN thấy, BF-11) và gửi mail trực tiếp (không qua queue) tới các ADMIN.

## Trang /admin/queues
- Thống kê theo trạng thái, lọc trạng thái + loại job, phân trang, tự làm mới theo khung giờ (7h–23h 10 giây, đêm 60 giây, `config/queue-poll.ts`).
- Payload hiển thị đã che các trường nhạy cảm (`token`, `code`, `otp`, `password`, `secret`). Job có `orderId` được kèm `orderCode` để tra ở `/admin/orders`.
- **Thử lại** chỉ với job `failed`; **Hủy** với job `pending` hoặc `failed`. Bấm 2 lần chỉ 1 lần có tác dụng, lần sau 409. Cả hai đều ghi audit log (`queue.retried`, `queue.cancelled`).

## Dọn dữ liệu
| Cron | Giờ | Quy tắc |
|---|---|---|
| Token | 01:00 | Xóa refresh/revoked token hết hạn |
| Queue | 01:30 | Xóa job `completed`; job `failed`/`cancelled` giữ 60 ngày |
| Thông báo | 02:00 | Xóa thông báo cũ hơn 90 ngày |

## Lưu ý về mail
SMTP trả "thành công" khi **nhận** thư, chưa biết địa chỉ có tồn tại không. Gửi tới địa chỉ không tồn tại thì job vẫn `completed`, thư báo lỗi (bounce) về sau trong hộp thư người gửi. Job chỉ lỗi khi SMTP hỏng, sai cấu hình hoặc lỗi trong handler.

## Cần kiểm tra
- [ ] Tắt worker rồi đăng ký: job nằm chờ. Bật worker lại thì mail được gửi.
- [ ] SMTP lỗi: job thử lại đúng lịch 1/5/15/30/60 phút, không làm API báo lỗi.
- [ ] Lỗi lần 5: job `failed`, có chuông JOB_FAILED và mail tới ADMIN.
- [ ] Thử lại / hủy trên `/admin/queues`, bấm đúp → 409, có dòng audit.
- [ ] Đơn chuyển SHIPPING / DELIVERED: khách nhận mail; đổi trạng thái lỗi thì không có job.
- [ ] Cron chạy đúng lịch, log số dòng đã dọn.
- [ ] Không có job nào kẹt mãi ở trạng thái đang chạy (**cần xác minh** cơ chế khi worker chết giữa chừng).
- [ ] Môi trường deploy có chạy đủ 3 tiến trình (`start`, `start:worker`, `start:cron`).
