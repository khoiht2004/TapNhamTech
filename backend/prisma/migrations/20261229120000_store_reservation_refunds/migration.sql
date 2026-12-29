-- AlterTable
ALTER TABLE `bank_transactions` MODIFY `status` ENUM('MATCHED', 'UNMATCHED', 'IGNORED', 'REFUND') NOT NULL;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `reserved_store_id` INTEGER UNSIGNED NULL;

-- AlterTable
ALTER TABLE `store_inventories` ADD COLUMN `reserved` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `refund_requests` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `amount` DECIMAL(15, 0) NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `status` ENUM('PENDING', 'DONE') NOT NULL DEFAULT 'PENDING',
    `note` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processed_at` DATETIME(3) NULL,
    `order_id` INTEGER UNSIGNED NULL,
    `payment_id` INTEGER UNSIGNED NULL,
    `bank_transaction_id` INTEGER UNSIGNED NULL,
    `processed_by_id` INTEGER UNSIGNED NULL,

    UNIQUE INDEX `refund_requests_public_id_key`(`public_id`),
    UNIQUE INDEX `refund_requests_bank_transaction_id_key`(`bank_transaction_id`),
    INDEX `refund_requests_status_created_at_idx`(`status`, `created_at`),
    INDEX `refund_requests_order_id_idx`(`order_id`),
    INDEX `refund_requests_payment_id_idx`(`payment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `orders_reserved_store_id_idx` ON `orders`(`reserved_store_id`);

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_reserved_store_id_fkey` FOREIGN KEY (`reserved_store_id`) REFERENCES `stores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refund_requests` ADD CONSTRAINT `refund_requests_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refund_requests` ADD CONSTRAINT `refund_requests_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refund_requests` ADD CONSTRAINT `refund_requests_bank_transaction_id_fkey` FOREIGN KEY (`bank_transaction_id`) REFERENCES `bank_transactions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refund_requests` ADD CONSTRAINT `refund_requests_processed_by_id_fkey` FOREIGN KEY (`processed_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

