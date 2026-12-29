-- AlterTable
ALTER TABLE `payments` ADD COLUMN `expires_at` DATETIME(3) NULL,
    ADD COLUMN `payment_code` VARCHAR(32) NULL;

-- CreateTable
CREATE TABLE `bank_accounts` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `bank_code` VARCHAR(20) NOT NULL,
    `bank_name` VARCHAR(100) NOT NULL,
    `account_number` VARCHAR(30) NOT NULL,
    `account_name` VARCHAR(100) NOT NULL,
    `branch` VARCHAR(100) NULL,
    `transfer_prefix` VARCHAR(10) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bank_transactions` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `public_id` CHAR(12) NOT NULL,
    `sepay_id` BIGINT UNSIGNED NOT NULL,
    `gateway` VARCHAR(50) NULL,
    `account_number` VARCHAR(30) NULL,
    `amount` DECIMAL(15, 0) NOT NULL,
    `content` VARCHAR(500) NOT NULL,
    `reference_code` VARCHAR(100) NULL,
    `transaction_date` DATETIME(3) NULL,
    `raw` JSON NOT NULL,
    `status` ENUM('MATCHED', 'UNMATCHED', 'IGNORED') NOT NULL,
    `note` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `payment_id` INTEGER UNSIGNED NULL,

    UNIQUE INDEX `bank_transactions_public_id_key`(`public_id`),
    UNIQUE INDEX `bank_transactions_sepay_id_key`(`sepay_id`),
    INDEX `bank_transactions_status_created_at_idx`(`status`, `created_at`),
    INDEX `bank_transactions_payment_id_idx`(`payment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `payments_payment_code_key` ON `payments`(`payment_code`);

-- CreateIndex
CREATE INDEX `payments_method_status_expires_at_idx` ON `payments`(`method`, `status`, `expires_at`);

-- AddForeignKey
ALTER TABLE `bank_transactions` ADD CONSTRAINT `bank_transactions_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

