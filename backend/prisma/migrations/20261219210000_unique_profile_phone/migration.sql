-- TEXT không đánh unique index được nên chuyển sang VARCHAR(20)
ALTER TABLE `profiles` MODIFY `phone` VARCHAR(20) NULL;
CREATE UNIQUE INDEX `profiles_phone_key` ON `profiles`(`phone`);
