# BF-01: Xác thực tài khoản

**Code:** `backend/src/modules/auth`, `frontend/src/app/(auth)`
**Người dùng:** khách vãng lai, khách hàng, nhân viên, admin

## Sơ đồ
```mermaid
flowchart TD
  R[Đăng ký: tên, email, SĐT, mật khẩu] --> R1{Email/SĐT đã dùng?}
  R1 -- Có --> R2[409 Email đã tồn tại]
  R1 -- Không --> R3[Tạo user chưa xác thực<br/>sinh OTP, đẩy job gửi mail]
  R3 --> V[Trang xác thực email: nhập OTP]
  V --> V1{OTP đúng & còn hạn?}
  V1 -- Sai --> V2[400 OTP không hợp lệ]
  V1 -- Hết hạn --> V3[400 OTP hết hạn → Gửi lại mã]
  V3 --> R3
  V1 -- Đúng --> L
  L[Đăng nhập email + mật khẩu] --> L1{Đúng & tài khoản đang mở?}
  L1 -- Không --> L2[401 Sai thông tin]
  L1 -- Chưa xác thực --> L3[403 → chuyển sang xác thực]
  L1 -- Có --> T[Cấp access token + refresh token]
  T --> U[Gọi API với access token]
  U -- Hết hạn --> RF[POST /auth/refresh-token]
  RF -- Hợp lệ --> T
  RF -- Hết hạn/thu hồi --> L
  U --> LO[Đăng xuất: thu hồi refresh + access token]
  U --> CP[Đổi mật khẩu → mail thông báo]
```

## Các bước và quy tắc
| Bước | API | Quy tắc |
|---|---|---|
| Đăng ký | `POST /auth/register` | Có giới hạn tần suất. Email trùng → 409. User tạo ra chưa xác thực, OTP gửi qua hàng đợi (BF-10) |
| Xác thực | `POST /auth/verify-email` | OTP có thời hạn (`OTP_TTL_MS`). Đã xác thực rồi thì 400 |
| Gửi lại mã | `POST /auth/resend-verification` | Có giới hạn tần suất, sinh OTP mới |
| Đăng nhập | `POST /auth/login` | 10 lần mỗi 15 phút. Tài khoản bị khóa coi như sai thông tin (401). Chưa xác thực → 403 |
| Làm mới phiên | `POST /auth/refresh-token` | Refresh token phải còn trong DB và chưa hết hạn |
| Đăng xuất | `POST /auth/logout` | Xóa refresh token, ghi access token vào `revoked_tokens` |
| Thông tin tôi | `GET /auth/me` | Cần đăng nhập |
| Đổi mật khẩu | `POST /auth/change-password` | Sai mật khẩu cũ → 400, đổi xong gửi mail thông báo |

## Cần kiểm tra
- [ ] Đăng ký trùng email, trùng SĐT.
- [ ] OTP sai, OTP hết hạn, gửi lại mã rồi dùng mã cũ.
- [ ] Đăng nhập khi chưa xác thực, khi bị khóa, khi vượt 10 lần.
- [ ] Access token hết hạn thì frontend tự refresh, refresh hỏng thì về trang đăng nhập.
- [ ] Sau đăng xuất, access token cũ bị từ chối.
- [ ] Đổi mật khẩu có nhận mail. Các phiên cũ có bị thu hồi không (**cần xác minh**).
- [ ] Trang đăng nhập còn hiện tài khoản demo không (phải ẩn trước khi deploy).
