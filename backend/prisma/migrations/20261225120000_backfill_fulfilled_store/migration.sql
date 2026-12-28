-- Đơn đã xác nhận trước khi có tồn kho chi nhánh chưa ghi chi nhánh xuất.
-- Nếu để null, hủy/hoàn các đơn này sẽ cộng lại tồn có thể bán nhưng không cộng kho chi nhánh
-- → lệch bất biến Σ store_inventories − hàng PENDING = product_variants.stock.
-- Gán chi nhánh đang hoạt động có id nhỏ nhất (cùng chi nhánh nhận phần dư khi chia kho ở migration trước).
UPDATE `orders`
SET `fulfilled_store_id` = (SELECT `id` FROM `stores` WHERE `is_active` = 1 ORDER BY `id` ASC LIMIT 1)
WHERE `fulfilled_store_id` IS NULL
  AND `status` IN ('CONFIRMED', 'PACKING', 'SHIPPING', 'DELIVERED');
