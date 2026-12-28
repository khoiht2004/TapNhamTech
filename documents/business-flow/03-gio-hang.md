# BF-03: Giỏ hàng

**Code:** `backend/src/modules/cart`, `frontend/src/components/cart/cart-sheet.tsx`, `services/cart.service.ts`
**Người dùng:** khách hàng đã đăng nhập. Giỏ lưu ở server theo từng tài khoản; frontend chỉ giữ trạng thái đóng/mở.

## Sơ đồ
```mermaid
flowchart TD
  A[Bấm Thêm vào giỏ] --> A1{Đã đăng nhập?}
  A1 -- Chưa --> A2[Hiện yêu cầu đăng nhập]
  A1 -- Rồi --> A3[POST /cart/items<br/>variantId hoặc productId → phiên bản mặc định]
  A3 --> A4{Phiên bản đang bán & đủ hàng?<br/>tổng SL <= 10/phiên bản}
  A4 -- Không --> A5[409 / 422 kèm thông báo]
  A4 -- Có --> A6[Cộng dồn nếu đã có trong giỏ]
  A6 --> G[Cart sheet: GET /cart]
  G --> U[Tăng/giảm PATCH /cart/items/:id]
  G --> X[Xóa DELETE /cart/items/:id]
  G --> P[Thanh toán → BF-04]
  L[Đăng xuất] --> L1[Đóng sheet, xóa cache giỏ phía client]
```

## Quy tắc
- Mỗi phiên bản tối đa 10 cái mỗi dòng (`MAX_QUANTITY_PER_LINE`).
- Giỏ không giữ hàng. Hàng chỉ được giữ khi đặt đơn (BF-04).
- Giỏ trả giá hiện tại (gồm flash sale) và tình trạng còn hàng của từng dòng.
- Đặt cả giỏ thì chỉ các dòng đã đặt bị xóa khỏi giỏ. "Mua ngay" không đụng giỏ.

## Cần kiểm tra
- [ ] Hai tài khoản khác nhau thấy hai giỏ khác nhau. Đăng xuất thì giỏ không còn hiện.
- [ ] Thêm quá 10, tăng quá tồn, sản phẩm vừa bị ẩn.
- [ ] Tăng/giảm số lượng trong cart sheet cập nhật tổng tiền đúng.
- [ ] Giá trong giỏ đổi khi flash sale bắt đầu/kết thúc.
- [ ] Khách vãng lai bấm thêm giỏ thì được yêu cầu đăng nhập, sau đó quay lại đúng trang.
