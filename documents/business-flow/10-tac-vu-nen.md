# BF-10: Tác vụ nền

**Code:** `backend/src/jobs` (hàng đợi trong DB), `backend/src/worker.ts`, `backend/src/scheduler.ts`, `backend/src/schedules`
**Tiến trình:** `npm run dev` chạy cùng lúc 3 tiến trình: `api`, `worker`, `cron`.

## Sơ đồ
```mermaid
flowchart LR
  API[API: đăng ký / gửi lại OTP / đổi mật khẩu] -->|queueService.push| Q[(Bảng queue)]
  Q --> W[Worker lấy job]
  W --> J1[sendVerificationEmail]
  W --> J2[sendPasswordChangeEmail]
  J1 & J2 --> M[SMTP: tên người gửi lấy từ thông tin cửa hàng]
  W -- Lỗi --> RT[Thử lại theo cấu hình job]
  C[Scheduler] --> C1[Dọn refresh token & revoked token hết hạn]
  C --> C2[Dọn job cũ trong queue]
```

## Cần kiểm tra
- [ ] Tắt worker rồi đăng ký: job nằm chờ. Bật worker lại thì mail được gửi.
- [ ] SMTP lỗi: job được thử lại, không làm API đăng ký báo lỗi.
- [ ] Cron chạy đúng lịch, log số dòng đã dọn.
- [ ] Không có job nào kẹt mãi ở trạng thái đang chạy (**cần xác minh** cơ chế khi worker chết giữa chừng).
- [ ] Môi trường deploy có chạy đủ 3 tiến trình (`start`, `start:worker`, `start:cron`).
