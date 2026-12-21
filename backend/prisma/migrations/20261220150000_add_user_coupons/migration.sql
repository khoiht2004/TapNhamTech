-- CreateTable
CREATE TABLE `user_coupons` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `user_id` INTEGER UNSIGNED NOT NULL,
    `coupon_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `user_coupons_public_id_key`(`public_id`),
    UNIQUE INDEX `user_coupons_user_id_coupon_id_key`(`user_id`, `coupon_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_coupons` ADD CONSTRAINT `user_coupons_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_coupons` ADD CONSTRAINT `user_coupons_coupon_id_fkey` FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


-- Khách đã từng dùng mã nào thì mã đó nằm sẵn trong kho
INSERT INTO `user_coupons` (`public_id`, `user_id`, `coupon_id`)
SELECT LEFT(MD5(CONCAT(UUID(), `user_id`, '-', `coupon_id`)), 12), `user_id`, `coupon_id`
FROM `coupon_usages`
GROUP BY `user_id`, `coupon_id`;
