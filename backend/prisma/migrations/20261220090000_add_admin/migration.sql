-- AlterTable
ALTER TABLE `coupons` ADD COLUMN `audience` ENUM('ALL', 'NEW_CUSTOMER') NOT NULL DEFAULT 'ALL';

-- AlterTable
ALTER TABLE `order_items` ADD COLUMN `flash_sale_item_id` INTEGER UNSIGNED NULL;

-- CreateTable
CREATE TABLE `flash_sales` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `starts_at` DATETIME(3) NOT NULL,
    `ends_at` DATETIME(3) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `flash_sales_public_id_key`(`public_id`),
    INDEX `flash_sales_is_active_starts_at_ends_at_idx`(`is_active`, `starts_at`, `ends_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `flash_sale_items` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `sale_price` DECIMAL(15, 0) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `sold_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `flash_sale_id` INTEGER UNSIGNED NOT NULL,
    `variant_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `flash_sale_items_public_id_key`(`public_id`),
    INDEX `flash_sale_items_variant_id_idx`(`variant_id`),
    UNIQUE INDEX `flash_sale_items_flash_sale_id_variant_id_key`(`flash_sale_id`, `variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `store_settings` (
    `id` INTEGER UNSIGNED NOT NULL DEFAULT 1,
    `name` VARCHAR(100) NOT NULL,
    `tagline` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `sales_hotline` VARCHAR(20) NOT NULL,
    `support_hotline` VARCHAR(20) NOT NULL,
    `complaint_hotline` VARCHAR(20) NOT NULL,
    `opening_hours` VARCHAR(100) NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stores` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `street` VARCHAR(255) NOT NULL,
    `ward` VARCHAR(100) NOT NULL,
    `province` VARCHAR(100) NOT NULL,
    `ward_code` VARCHAR(10) NULL,
    `province_code` VARCHAR(10) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `stores_public_id_key`(`public_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `order_items_flash_sale_item_id_idx` ON `order_items`(`flash_sale_item_id`);

-- AddForeignKey
ALTER TABLE `flash_sale_items` ADD CONSTRAINT `flash_sale_items_flash_sale_id_fkey` FOREIGN KEY (`flash_sale_id`) REFERENCES `flash_sales`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `flash_sale_items` ADD CONSTRAINT `flash_sale_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_flash_sale_item_id_fkey` FOREIGN KEY (`flash_sale_item_id`) REFERENCES `flash_sale_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;


-- Dữ liệu ban đầu: đúng thông tin đang hiển thị trên website trước khi có trang quản trị
INSERT INTO `store_settings` (`id`, `name`, `tagline`, `email`, `sales_hotline`, `support_hotline`, `complaint_hotline`, `opening_hours`, `updated_at`)
VALUES (1, 'Tạp Nham Tech', 'Tech & PC Store', 'hotro@tapnhamtech.vn', '1800 6868', '1800 6869', '1800 6870', '08:30 - 21:30, tất cả các ngày', CURRENT_TIMESTAMP(3));

INSERT INTO `stores` (`public_id`, `name`, `street`, `ward`, `province`, `ward_code`, `province_code`, `updated_at`)
VALUES
    ('tntstorehcm1', 'Cửa hàng TNT Quận 10', '268 Lý Thường Kiệt', 'Phường Diên Hồng', 'Thành phố Hồ Chí Minh', '27169', '79', CURRENT_TIMESTAMP(3)),
    ('tntstorehan1', 'Cửa hàng TNT Hà Nội', '120 Thái Hà', 'Phường Đống Đa', 'Thành phố Hà Nội', '00235', '01', CURRENT_TIMESTAMP(3));
