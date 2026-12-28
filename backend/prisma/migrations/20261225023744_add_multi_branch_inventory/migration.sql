-- AlterTable
ALTER TABLE `orders` ADD COLUMN `fulfilled_store_id` INTEGER UNSIGNED NULL,
    ADD COLUMN `pickup_store_id` INTEGER UNSIGNED NULL;

-- AlterTable
ALTER TABLE `stock_movements` ADD COLUMN `store_id` INTEGER UNSIGNED NULL,
    MODIFY `reason` ENUM('INITIAL', 'ORDER', 'ORDER_CONFIRMED', 'ORDER_RELEASE', 'ADMIN_ADJUST') NOT NULL;

-- CreateTable
CREATE TABLE `store_inventories` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `stock` INTEGER NOT NULL DEFAULT 0,
    `updated_at` DATETIME(3) NOT NULL,
    `store_id` INTEGER UNSIGNED NOT NULL,
    `variant_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `store_inventories_public_id_key`(`public_id`),
    INDEX `store_inventories_variant_id_stock_idx`(`variant_id`, `stock`),
    INDEX `store_inventories_store_id_idx`(`store_id`),
    UNIQUE INDEX `store_inventories_store_id_variant_id_key`(`store_id`, `variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `orders_fulfilled_store_id_idx` ON `orders`(`fulfilled_store_id`);

-- CreateIndex
CREATE INDEX `stock_movements_store_id_created_at_idx` ON `stock_movements`(`store_id`, `created_at`);

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_pickup_store_id_fkey` FOREIGN KEY (`pickup_store_id`) REFERENCES `stores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_fulfilled_store_id_fkey` FOREIGN KEY (`fulfilled_store_id`) REFERENCES `stores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_store_id_fkey` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `store_inventories` ADD CONSTRAINT `store_inventories_store_id_fkey` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `store_inventories` ADD CONSTRAINT `store_inventories_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Check constraints
ALTER TABLE `store_inventories` ADD CONSTRAINT `chk_store_inventories_stock` CHECK (`stock` >= 0);
ALTER TABLE `product_variants` ADD CONSTRAINT `chk_product_variants_stock` CHECK (`stock` >= 0);

-- Backfill: chia đều tồn kho thực tế (tồn khả dụng + số lượng đơn PENDING) vào các chi nhánh đang hoạt động
INSERT INTO `store_inventories` (`public_id`, `store_id`, `variant_id`, `stock`, `updated_at`)
SELECT
    SUBSTRING(MD5(CONCAT(s.id, ':', pv.id)), 1, 12),
    s.id,
    pv.id,
    CASE
        WHEN s.rn = 1 THEN (pv.stock + COALESCE(p.pending_qty, 0)) - (s.cnt - 1) * FLOOR((pv.stock + COALESCE(p.pending_qty, 0)) / s.cnt)
        ELSE FLOOR((pv.stock + COALESCE(p.pending_qty, 0)) / s.cnt)
    END,
    NOW(3)
FROM `product_variants` pv
CROSS JOIN (
    SELECT `id`, ROW_NUMBER() OVER (ORDER BY `id` ASC) AS `rn`, COUNT(*) OVER () AS `cnt`
    FROM `stores`
    WHERE `is_active` = 1
) s
LEFT JOIN (
    SELECT oi.`variant_id`, SUM(oi.`quantity`) AS `pending_qty`
    FROM `order_items` oi
    INNER JOIN `orders` o ON o.`id` = oi.`order_id`
    WHERE o.`status` = 'PENDING' AND oi.`variant_id` IS NOT NULL
    GROUP BY oi.`variant_id`
) p ON p.`variant_id` = pv.`id`;
