/**
 * Từ khóa người dùng gõ → câu cho MATCH ... AGAINST (... IN BOOLEAN MODE): mọi từ đều phải có.
 * Bỏ ký tự điều khiển của boolean mode để khách không gõ được cú pháp lạ.
 * Từ dưới 2 ký tự bị bỏ vì parser ngram (ngram_token_size = 2) không đánh index chúng.
 * Trả null khi không còn từ nào: nơi gọi tự chuyển sang LIKE.
 */
export function toFulltextQuery(text: string) {
  const words = text
    .replace(/[+\-<>()~*"@]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2);
  return words.length ? words.map((word) => `+${word}`).join(" ") : null;
}
