-- AlterTable
ALTER TABLE `products` ADD COLUMN `rating_avg` DECIMAL(2, 1) NOT NULL DEFAULT 0,
    ADD COLUMN `rating_count` INTEGER UNSIGNED NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `stock_movements` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `change` INTEGER NOT NULL,
    `stock_after` INTEGER NOT NULL,
    `reason` ENUM('INITIAL', 'ORDER', 'ORDER_RELEASE', 'ADMIN_ADJUST') NOT NULL,
    `note` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `variant_id` INTEGER UNSIGNED NOT NULL,
    `order_id` INTEGER UNSIGNED NULL,
    `user_id` INTEGER UNSIGNED NULL,

    UNIQUE INDEX `stock_movements_public_id_key`(`public_id`),
    INDEX `stock_movements_variant_id_created_at_idx`(`variant_id`, `created_at`),
    INDEX `stock_movements_order_id_idx`(`order_id`),
    INDEX `stock_movements_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
-- ngram: tách chữ theo cụm 2 ký tự, tìm được tiếng Việt và từ khóa gõ dở
CREATE FULLTEXT INDEX `products_name_ft` ON `products`(`name`) WITH PARSER ngram;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;


-- Điểm đánh giá lưu sẵn: tính từ review đang hiện
UPDATE `products` p
JOIN (
    SELECT `product_id`, ROUND(AVG(`rating`), 1) AS avg_rating, COUNT(*) AS cnt
    FROM `reviews` WHERE `is_hidden` = 0 GROUP BY `product_id`
) r ON r.`product_id` = p.`id`
SET p.`rating_avg` = r.avg_rating, p.`rating_count` = r.cnt;

-- Mốc đầu của lịch sử kho: tồn hiện tại của mọi phiên bản
INSERT INTO `stock_movements` (`public_id`, `change`, `stock_after`, `reason`, `note`, `variant_id`)
SELECT LEFT(REPLACE(UUID(), '-', ''), 12), `stock`, `stock`, 'INITIAL', 'Tồn kho lúc bắt đầu ghi lịch sử', `id`
FROM `product_variants`;
