-- AlterTable
ALTER TABLE `addresses` ADD COLUMN `label` VARCHAR(50) NULL,
    ADD COLUMN `province_code` VARCHAR(10) NULL,
    ADD COLUMN `ward_code` VARCHAR(10) NULL;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `delivery_method` ENUM('HOME', 'SHOWROOM') NOT NULL DEFAULT 'HOME',
    ADD COLUMN `showroom_name` VARCHAR(100) NULL;

-- AlterTable
ALTER TABLE `profiles` ADD COLUMN `birthday` DATE NULL,
    ADD COLUMN `gender` ENUM('MALE', 'FEMALE', 'OTHER') NULL;

-- CreateTable
CREATE TABLE `provinces` (
    `code` VARCHAR(10) NOT NULL,
    `name` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `wards` (
    `code` VARCHAR(10) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `province_code` VARCHAR(10) NOT NULL,

    INDEX `wards_province_code_idx`(`province_code`),
    PRIMARY KEY (`code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `addresses_province_code_idx` ON `addresses`(`province_code`);

-- CreateIndex
CREATE INDEX `addresses_ward_code_idx` ON `addresses`(`ward_code`);

-- AddForeignKey
ALTER TABLE `addresses` ADD CONSTRAINT `addresses_province_code_fkey` FOREIGN KEY (`province_code`) REFERENCES `provinces`(`code`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `addresses` ADD CONSTRAINT `addresses_ward_code_fkey` FOREIGN KEY (`ward_code`) REFERENCES `wards`(`code`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wards` ADD CONSTRAINT `wards_province_code_fkey` FOREIGN KEY (`province_code`) REFERENCES `provinces`(`code`) ON DELETE CASCADE ON UPDATE CASCADE;

