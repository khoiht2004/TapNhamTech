# BF-05: Vòng đời đơn hàng

**Code:** `backend/src/modules/order` (phía khách), `backend/src/modules/admin/orders` (phía admin), `release-order.ts`
**Người dùng:** khách hàng (xem, hủy đơn chờ, mua lại), nhân viên/admin (chuyển trạng thái)

## Máy trạng thái
```mermaid
stateDiagram-v2
  [*] --> PENDING: Khách đặt (giữ hàng)
  PENDING --> CONFIRMED: NV chọn chi nhánh xuất kho
  PENDING --> CANCELLED: Khách hoặc NV hủy
  CONFIRMED --> PACKING
  CONFIRMED --> CANCELLED
  PACKING --> SHIPPING: Giao tận nơi
  PACKING --> DELIVERED: Nhận tại cửa hàng
  PACKING --> CANCELLED
  SHIPPING --> DELIVERED: COD → PAID
  SHIPPING --> RETURNED
  DELIVERED --> RETURNED
  CANCELLED --> [*]
  RETURNED --> [*]
  DELIVERED --> [*]
```

## Luồng xử lý
```mermaid
flowchart TD
  A[Admin: danh sách đơn<br/>lọc trạng thái, tìm mã/email, thống kê] --> B[Mở sheet chi tiết]
  B --> C{Nút theo nextStatuses}
  C -- Đã xác nhận --> D[Dialog chọn chi nhánh<br/>đủ / thiếu từng món]
  D --> D1[PATCH status CONFIRMED + storeId<br/>trừ kho chi nhánh → BF-06]
  C -- Đóng gói / Giao / Đã giao --> E[PATCH status]
  E -- DELIVERED --> E1[Payment COD PENDING → PAID]
  C -- Hủy / Hoàn --> F[Nhập lý do >= 3 ký tự]
  F --> G[releaseOrder]
  G --> G1[Trả tồn có thể bán<br/>+ trả kho chi nhánh nếu đã xuất]
  G --> G2[Trả suất flash sale]
  G --> G3[Xóa coupon usage, giảm lượt dùng mã]
  G --> G4[Payment PENDING → FAILED<br/>PAID → REFUNDED]
  K[Khách: Đơn của tôi] --> K1[Hủy khi còn PENDING<br/>POST /orders/:id/cancel]
  K1 --> G
  K --> K2[Mua lại: thêm các món còn bán vào giỏ<br/>báo tên món bị bỏ qua]
```

## Quy tắc
- Bước tiếp theo hợp lệ do `nextStatuses(status, deliveryMethod)` quyết định. Đơn STORE bỏ qua SHIPPING.
- Trạng thái cũ nằm trong điều kiện UPDATE: 2 người bấm cùng lúc thì chỉ 1 người thành công, người còn lại nhận 409.
- Mỗi lần đổi trạng thái ghi `order_status_history` (người đổi, ghi chú, chi nhánh xuất nếu có).
- Khách chỉ hủy được đơn PENDING. Hủy/hoàn bắt buộc có lý do.
- Chuyển sang SHIPPING hoặc DELIVERED: đẩy job `sendOrderStatusEmail` gửi mail cho khách trong cùng transaction (BF-10).
- Mỗi lần admin đổi trạng thái ghi audit `order.status_changed`; đơn mới và khách tự hủy tạo thông báo chuông (BF-11).

## Cần kiểm tra
- [ ] Đi đủ vòng đời HOME: PENDING → CONFIRMED → PACKING → SHIPPING → DELIVERED (payment thành PAID).
- [ ] Vòng đời STORE không có SHIPPING.
- [ ] Gọi API nhảy cóc (PENDING → DELIVERED) → 409.
- [ ] Hủy ở từng trạng thái: kho, flash sale, lượt mã, payment đều được trả đúng.
- [ ] Hoàn hàng sau DELIVERED: payment PAID → REFUNDED, kho về đúng chi nhánh.
- [ ] Khách hủy đơn đã CONFIRMED → 409.
- [ ] Mua lại khi có món đã ẩn/hết hàng: báo đúng tên món bị bỏ qua.
- [ ] Thống kê đơn (stats) khớp với danh sách theo từng trạng thái.
- [ ] Mã giảm giá của đơn đã hủy vẫn còn trong ví và dùng lại được.
