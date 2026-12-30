-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `is_system` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_public_id_key`(`public_id`),
    UNIQUE INDEX `roles_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `role_id` INTEGER UNSIGNED NOT NULL,
    `permission` VARCHAR(50) NOT NULL,

    PRIMARY KEY (`role_id`, `permission`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_roles` (
    `user_id` INTEGER UNSIGNED NOT NULL,
    `role_id` INTEGER UNSIGNED NOT NULL,

    INDEX `user_roles_role_id_idx`(`role_id`),
    PRIMARY KEY (`user_id`, `role_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_stores` (
    `user_id` INTEGER UNSIGNED NOT NULL,
    `store_id` INTEGER UNSIGNED NOT NULL,

    INDEX `user_stores_store_id_idx`(`store_id`),
    PRIMARY KEY (`user_id`, `store_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_stores` ADD CONSTRAINT `user_stores_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_stores` ADD CONSTRAINT `user_stores_store_id_fkey` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


-- Seed: giữ nguyên hành vi như trước RBAC
-- "Quản trị viên" chỉ để hiển thị: tài khoản loại ADMIN luôn đủ quyền
INSERT INTO `roles` (`public_id`, `name`, `description`, `is_system`, `updated_at`)
VALUES ('roleadmin000', 'Quản trị viên', 'Toàn quyền, áp dụng cho tài khoản loại Quản trị', true, CURRENT_TIMESTAMP(3));

-- "Nhân viên": đúng các quyền STAFF có trước khi có RBAC
INSERT INTO `roles` (`public_id`, `name`, `description`, `is_system`, `updated_at`)
VALUES ('rolestaff000', 'Nhân viên', 'Vận hành hằng ngày: đơn hàng, sản phẩm, kho, khuyến mãi', false, CURRENT_TIMESTAMP(3));

INSERT INTO `role_permissions` (`role_id`, `permission`)
SELECT r.`id`, p.`permission`
FROM `roles` r
CROSS JOIN (
  SELECT 'dashboard.view' AS `permission` UNION ALL SELECT 'order.view' UNION ALL SELECT 'order.update_status'
  UNION ALL SELECT 'order.all_stores' UNION ALL SELECT 'product.view' UNION ALL SELECT 'product.edit'
  UNION ALL SELECT 'stock.adjust' UNION ALL SELECT 'stock.all_stores' UNION ALL SELECT 'category.manage'
  UNION ALL SELECT 'flash_sale.manage' UNION ALL SELECT 'coupon.manage'
) p
WHERE r.`public_id` = 'rolestaff000';

INSERT INTO `user_roles` (`user_id`, `role_id`)
SELECT u.`id`, r.`id` FROM `users` u JOIN `roles` r ON r.`public_id` = 'rolestaff000' WHERE u.`role` = 'STAFF';
