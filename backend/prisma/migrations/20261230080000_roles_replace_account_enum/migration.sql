-- Loại tài khoản không lưu riêng nữa mà suy ra từ vai trò:
--   có vai trò hệ thống "Quản trị viên" = Quản trị, có vai trò khác = Nhân viên, không có = Khách hàng

-- 1. Tài khoản ADMIN cũ → gán vai trò hệ thống (STAFF đã được gán "Nhân viên" ở migration rbac)
INSERT IGNORE INTO `user_roles` (`user_id`, `role_id`)
SELECT u.`id`, r.`id` FROM `users` u JOIN `roles` r ON r.`is_system` = true WHERE u.`role` = 'ADMIN';

-- STAFF chưa có vai trò nào (phòng hờ) → "Nhân viên", để không bị thành Khách hàng
INSERT IGNORE INTO `user_roles` (`user_id`, `role_id`)
SELECT u.`id`, r.`id` FROM `users` u JOIN `roles` r ON r.`public_id` = 'rolestaff000'
WHERE u.`role` = 'STAFF' AND NOT EXISTS (SELECT 1 FROM `user_roles` ur WHERE ur.`user_id` = u.`id`);

-- Khách hàng không thuộc chi nhánh nào
DELETE us FROM `user_stores` us JOIN `users` u ON u.`id` = us.`user_id` WHERE u.`role` = 'USER';

-- 2. Bỏ cột loại tài khoản
ALTER TABLE `users` DROP COLUMN `role`;

-- 3. Migration rbac seed bằng CURRENT_TIMESTAMP (giờ phiên MySQL) trong khi Prisma lưu UTC
UPDATE `roles` SET `created_at` = UTC_TIMESTAMP(3), `updated_at` = UTC_TIMESTAMP(3)
WHERE `public_id` IN ('roleadmin000', 'rolestaff000');
