# BF-06: Tồn kho theo chi nhánh

**Code:** bảng `store_inventories`, `admin/orders/orders.service.ts` (xác nhận), `order/release-order.ts`, `admin/products/products.service.ts`, `inventory/stock-movement.ts`, trang `/admin/quick-lookup`
**Người dùng:** khách (chỉ thấy tình trạng), nhân viên/admin

## Hai con số tồn kho
| Con số | Ý nghĩa |
|---|---|
| `store_inventories.stock` | Hàng thật đang nằm ở chi nhánh |
| `product_variants.stock` | Hàng **có thể bán** = Σ kho chi nhánh − hàng đang giữ cho đơn PENDING |

**Bất biến:** `Σ store_inventories.stock − Σ qty đơn PENDING = product_variants.stock`, với mọi phiên bản.

## Sơ đồ
```mermaid
flowchart TD
  O[Khách đặt] -->|sellable −qty, ORDER| P[Đơn PENDING<br/>chưa gắn chi nhánh]
  P -->|Hủy| R1[sellable +qty<br/>ORDER_RELEASE]
  P -->|NV xác nhận| D[Dialog: từng chi nhánh Đủ / Thiếu<br/>chọn sẵn cửa hàng khách nhận hoặc CN đủ hàng đầu tiên]
  D --> D1{Kho CN X >= qty mọi dòng?<br/>UPDATE có điều kiện}
  D1 -- Không --> D2[409 nêu món thiếu, rollback<br/>đơn vẫn PENDING]
  D1 -- Có --> C[CONFIRMED · fulfilledStore = X<br/>kho X −qty · ORDER_CONFIRMED]
  C -->|Hủy / Hoàn| R2[kho X +qty, sellable +qty<br/>ORDER_RELEASE kèm store]
  A[Admin sửa tồn từng chi nhánh<br/>trong form sản phẩm] -->|kho X +Δ, sellable +Δ| AJ[ADMIN_ADJUST kèm store + lý do]
  Q[Tra cứu nhanh: tên / SKU / ID / slug] --> Q1[Tồn từng chi nhánh của mọi phiên bản]
```

## Quy tắc
- Không tách đơn: một đơn xuất từ đúng một chi nhánh.
- Phiên bản mới: tồn ban đầu ghi `INITIAL` theo từng chi nhánh. Body cũ chỉ có `stock` thì dồn vào chi nhánh đầu tiên.
- Sửa tồn dùng `loadedStock` (số lúc mở form) để chỉ áp phần chênh lệch, không ghi đè số vừa bán.
- CHECK `stock >= 0` ở cả `store_inventories` và `product_variants`.
- Khách chỉ thấy Còn hàng / Chỉ còn N (N < 10) / Hết hàng.

## Hạn chế hiện tại
- Chưa có phiếu chuyển kho. Nếu tổng đủ nhưng không chi nhánh nào đủ một mình thì phải sửa tay tồn trong form sản phẩm trước khi xác nhận.
- Chưa có trường chi nhánh cho nhân viên (`users.store_id`).

## Cần kiểm tra
Đã có test tự động, xem `.claude/reports/2026-12-25-ton-kho-chi-nhanh-test.md`. Kết quả: 41 ca E2E, 14 unit test, 22 ca UI.
- [ ] Chạy lại script bất biến sau mỗi đợt thay đổi luồng đơn/kho: phải ra 0 dòng lệch.
- [ ] Xác nhận song song 2 đơn giành hàng cuối: 1 thành công, 1 nhận 409.
- [ ] Lịch sử kho lọc theo phiên bản, mỗi dòng có chi nhánh và người thao tác.
- [ ] Lọc danh sách sản phẩm theo chi nhánh (API có `store`, **UI chưa có bộ lọc**).
