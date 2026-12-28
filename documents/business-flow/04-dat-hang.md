# BF-04: Thanh toán và đặt hàng

**Code:** `backend/src/modules/order/order.service.ts` (`preview`, `create`, `quote`), `frontend/src/app/(checkout)/payment`
**Người dùng:** khách hàng đã đăng nhập

## Sơ đồ
```mermaid
flowchart TD
  P[Trang /payment] --> P1[Chọn nguồn: cả giỏ hoặc Mua ngay items]
  P1 --> P2{Hình thức nhận}
  P2 -- HOME --> P3[Chọn địa chỉ trong sổ<br/>mặc định được điền sẵn]
  P2 -- STORE --> P4[Chọn cửa hàng GET /orders/stores<br/>nhập tên + SĐT người nhận]
  P3 --> Q
  P4 --> Q
  Q[POST /orders/preview<br/>tạm tính, phí ship, mã giảm giá] --> Q1[Hiện tổng tiền + lỗi mã nếu có]
  Q1 --> PM[Thanh toán: COD<br/>Chuyển khoản chỉ hiển thị, chưa mở]
  PM --> C[POST /orders + expectedTotal]
  C --> T{{Transaction}}
  T --> T1[Khóa user FOR UPDATE<br/>chống bấm đúp]
  T1 --> T2{Giỏ rỗng / lỗi mã / tổng đổi?}
  T2 -- Có --> E1[400 / 409 → khách tải lại]
  T2 -- Không --> T3[Trừ tồn có thể bán có điều kiện<br/>sắp theo variantId]
  T3 -- Thiếu --> E2[409 'X không còn đủ hàng' → rollback]
  T3 --> T4[Giữ suất flash sale có điều kiện]
  T4 -- Hết suất --> E3[409 → rollback]
  T4 --> T5[Tăng lượt dùng mã, thêm mã vào ví]
  T5 -- Hết lượt --> E4[409 → rollback]
  T5 --> T6[Tạo đơn PENDING + items snapshot<br/>payment COD PENDING + lịch sử]
  T6 --> T7[Ghi stock_movements ORDER]
  T7 --> T8[Xóa các dòng đã đặt khỏi giỏ]
  T8 --> OK[/payment/success → BF-05/]
```

## Quy tắc tính tiền (nguồn duy nhất: `quote`)
- `subtotal` = Σ đơn giá × số lượng, trong đó đơn giá lấy từ `resolvePrice` (flash sale > giá KM > giá gốc).
- `shippingFee` = 0 nếu nhận tại cửa hàng hoặc `subtotal >= 500.000`; còn lại 30.000.
- `discount` lấy từ đánh giá mã giảm giá (BF-07).
- `total = subtotal − discount + shippingFee`. Nếu khác `expectedTotal` khách gửi lên → 409 `ORDER_TOTAL_CHANGED`.

## Quy tắc khác
- Địa chỉ và cửa hàng được **snapshot** vào đơn, nên sửa sổ địa chỉ sau này không ảnh hưởng đơn cũ. Đơn STORE lưu thêm `pickupStoreId`.
- Đặt hàng chỉ **giữ hàng** khỏi tồn có thể bán, chưa trừ kho chi nhánh (xem BF-06).
- Mỗi đơn tối đa 20 dòng, không trùng phiên bản.
- Backend chặn mọi phương thức trả tiền khác COD.

## Cần kiểm tra
- [ ] Đặt từ giỏ và từ "Mua ngay". Giỏ chỉ mất đúng các dòng đã đặt.
- [ ] Địa chỉ mặc định được điền sẵn. Chưa có địa chỉ thì bắt buộc thêm.
- [ ] Phí ship: 499.999 / 500.000 / nhận tại cửa hàng.
- [ ] Đổi giá ngay trước khi bấm đặt → 409 và trang tải lại tổng mới.
- [ ] Bấm đặt 2 lần liên tiếp chỉ ra 1 đơn.
- [ ] 2 khách cùng mua món cuối: 1 thành công, 1 nhận 409, tồn không âm.
- [ ] Flash sale hết suất giữa chừng, mã hết lượt giữa chừng → rollback sạch (kho, suất, lượt mã đều về như cũ).
- [ ] Gửi `paymentMethod` khác COD → 422.
- [ ] Trang success hiện mã đơn, link tới đơn của tôi.
