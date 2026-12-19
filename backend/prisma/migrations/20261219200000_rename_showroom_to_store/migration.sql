-- Đổi tên showroom → store, giữ nguyên dữ liệu đơn cũ
ALTER TABLE `orders` CHANGE COLUMN `showroom_name` `store_name` VARCHAR(100) NULL;

-- Nới enum, chuyển dữ liệu, rồi mới bỏ giá trị cũ
ALTER TABLE `orders` MODIFY `delivery_method` ENUM('HOME', 'SHOWROOM', 'STORE') NOT NULL DEFAULT 'HOME';
UPDATE `orders` SET `delivery_method` = 'STORE' WHERE `delivery_method` = 'SHOWROOM';
ALTER TABLE `orders` MODIFY `delivery_method` ENUM('HOME', 'STORE') NOT NULL DEFAULT 'HOME';
