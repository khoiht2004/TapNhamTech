-- Prisma lưu giờ UTC, nhưng mốc đầu kỳ ở migration trước lấy CURRENT_TIMESTAMP theo múi giờ máy chủ MySQL.
-- Trừ đúng độ lệch múi giờ của máy chủ để các dòng này xếp đúng thứ tự với dòng do backend ghi.
UPDATE `stock_movements`
SET `created_at` = `created_at` - INTERVAL TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), NOW()) SECOND
WHERE `reason` = 'INITIAL' AND `user_id` IS NULL AND `note` = 'Tồn kho lúc bắt đầu ghi lịch sử';
