-- Prisma không khai báo được CHECK trong schema: DB tự chặn dữ liệu sai kể cả khi code có bug
ALTER TABLE `product_variants`
    ADD CONSTRAINT `chk_variant_stock` CHECK (`stock` >= 0),
    ADD CONSTRAINT `chk_variant_price` CHECK (`price` > 0),
    ADD CONSTRAINT `chk_variant_sale_price` CHECK (`sale_price` IS NULL OR `sale_price` < `price`);

ALTER TABLE `flash_sale_items`
    ADD CONSTRAINT `chk_flash_sold` CHECK (`sold_count` >= 0 AND `sold_count` <= `quantity`);

ALTER TABLE `coupons`
    ADD CONSTRAINT `chk_coupon_used` CHECK (`used_count` >= 0),
    ADD CONSTRAINT `chk_coupon_value` CHECK (`value` > 0);

ALTER TABLE `reviews`
    ADD CONSTRAINT `chk_review_rating` CHECK (`rating` BETWEEN 1 AND 5);

ALTER TABLE `order_items`
    ADD CONSTRAINT `chk_order_item_quantity` CHECK (`quantity` > 0);
