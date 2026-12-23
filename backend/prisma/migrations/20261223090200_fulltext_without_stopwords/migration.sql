-- Danh sách stopword mặc định là tiếng Anh ("on", "an", "in", "at"...). Với parser ngram,
-- các cụm 2 chữ đó bị bỏ khỏi index nên "iphone" mất cụm "on", còn "tai nghe" không tìm ra.
-- Tạo lại index khi tắt stopword: InnoDB lưu thiết lập này theo index, kể cả lúc truy vấn.
SET SESSION innodb_ft_enable_stopword = 0;
DROP INDEX `products_name_ft` ON `products`;
CREATE FULLTEXT INDEX `products_name_ft` ON `products`(`name`) WITH PARSER ngram;
SET SESSION innodb_ft_enable_stopword = 1;
