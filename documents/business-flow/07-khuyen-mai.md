# BF-07: Khuyến mãi (mã giảm giá và flash sale)

**Code:** `backend/src/modules/coupon` (ví mã), `admin/coupons`, `admin/flash-sales`, `pricing/variant-price.ts`, trang `/profile/coupons`, `/admin/coupons`, `/admin/flash-sales`

## Mã giảm giá
```mermaid
flowchart TD
  AD[Admin tạo / sửa / tạm dừng mã<br/>loại giảm, giá trị, đơn tối thiểu,<br/>hạn, tổng lượt, lượt mỗi người, đối tượng] --> W
  W[Khách lưu mã vào ví<br/>POST /coupons/mine] --> W1{Mã đang mở?<br/>còn lượt cá nhân? chưa lưu?}
  W1 -- Không --> W2[404 / 409]
  W1 -- Có --> W3[Ví: GET /coupons/mine<br/>kèm lý do không dùng được]
  W3 --> CK[Trang thanh toán chọn mã hoặc gõ tay]
  CK --> EV{evaluate: đang mở, chưa hết hạn,<br/>còn lượt, đúng đối tượng, đủ đơn tối thiểu}
  EV -- Lỗi --> EV1[couponError hiện ở preview<br/>đặt hàng → 409]
  EV -- OK --> EV2[Tính discount → BF-04]
  EV2 --> U[Đặt hàng: usedCount +1 có điều kiện<br/>tạo coupon_usage, thêm vào ví]
  U --> H[Hủy đơn: xóa usage, usedCount −1]
```

**Lý do mã không dùng được** (theo thứ tự kiểm tra): đã tạm dừng → hết hạn → hết lượt → chỉ dành cho khách mới.

## Flash sale
```mermaid
flowchart TD
  F[Admin tạo đợt: tên, bắt đầu, kết thúc] --> F1[Thêm phiên bản: giá flash, số suất<br/>số suất không vượt tồn]
  F1 --> F2{Đang trong khung giờ & đợt đang mở?}
  F2 -- Có --> F3[resolvePrice dùng giá flash<br/>hiện ở trang chủ / chi tiết / giỏ]
  F2 -- Không --> F4[Giá thường]
  F3 --> F5[Đặt hàng: soldCount +qty có điều kiện<br/>soldCount <= quantity]
  F5 --> F6[Hủy/hoàn: soldCount −qty]
```

## Cần kiểm tra
- [ ] Mã hết hạn, tạm dừng, hết lượt tổng, hết lượt cá nhân, chỉ dành cho khách mới, chưa đủ đơn tối thiểu: thông báo đúng ở ví và ở thanh toán.
- [ ] Giảm theo % có trần (nếu có), giảm cố định không làm tổng âm.
- [ ] 2 người dùng lượt cuối cùng lúc: 1 thành công.
- [ ] Hủy đơn trả lại lượt. Mã vẫn còn trong ví.
- [ ] Mã `TNTDEAL500` ở thanh promo **chưa tồn tại trong DB**, cần tạo hoặc sửa nội dung thanh.
- [ ] Flash sale: trước giờ, trong giờ, sau giờ. Bán hết suất thì về giá thường hoặc hiện hết suất.
- [ ] Đợt flash sale bị tắt thì giá trong giỏ đổi ngay.
- [ ] Không thêm được suất vượt tồn có thể bán (CHECK `sold_count <= quantity`).
