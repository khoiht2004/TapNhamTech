# BF-09: Hồ sơ, sổ địa chỉ, người dùng và cửa hàng

**Code:** `backend/src/modules/{user,address,location,store}`, `admin/{users,store}`, trang `/profile/*`, `/admin/users`, `/admin/store`

## Phía khách hàng
```mermaid
flowchart TD
  P[Hồ sơ /profile] --> P1[Sửa tên, SĐT, ngày sinh, giới tính<br/>SĐT không trùng người khác]
  P --> P2[Ảnh đại diện: bấm ảnh → upload ngay<br/>gỡ ảnh; ảnh cũ bị xóa trên Cloudinary]
  P --> P3[Đổi mật khẩu → BF-01]
  A[Sổ địa chỉ /profile/addresses] --> A1[Thêm / sửa: tỉnh → phường từ dữ liệu hành chính mới<br/>tối đa 20 địa chỉ]
  A --> A2[Đặt mặc định: duy nhất 1]
  A --> A3[Xóa địa chỉ: đơn cũ không ảnh hưởng vì đã snapshot]
  O[Đơn của tôi /profile/orders] --> BF05[BF-05]
  W[Ví mã /profile/coupons] --> BF07[BF-07]
```

## Phía quản trị (chỉ ADMIN)
```mermaid
flowchart TD
  U[Quản lý người dùng] --> U1[Danh sách + đếm theo vai trò]
  U --> U2[Tạo tài khoản nhân viên/admin]
  U --> U3[Sửa thông tin, vai trò]
  U --> U4[Khóa / mở khóa: tài khoản khóa không đăng nhập được]
  S[Thông tin cửa hàng] --> S1[Tên, hotline, email... dùng ở footer, mail]
  S --> S2[Chi nhánh: thêm / sửa / ẩn<br/>chi nhánh ẩn không hiện khi chọn nhận hàng hay xuất kho]
```

## Cần kiểm tra
- [ ] SĐT trùng khi sửa hồ sơ → 409.
- [ ] Đặt mặc định địa chỉ mới thì địa chỉ cũ bỏ mặc định. Địa chỉ thứ 21 bị chặn.
- [ ] Dropdown tỉnh/phường đúng dữ liệu sau sáp nhập.
- [ ] Nhân viên gọi API `/admin/users`, `/admin/store` → 403.
- [ ] Admin tự khóa chính mình hoặc tự hạ quyền (**cần xác minh** có chặn chưa).
- [ ] Ẩn chi nhánh đang có tồn kho hoặc đơn chờ: dialog xác nhận không còn chi nhánh đó, đơn STORE đã chọn chi nhánh đó xử lý thế nào (**cần quyết định**).
- [ ] Footer, mail lấy đúng thông tin cửa hàng sau khi sửa.
