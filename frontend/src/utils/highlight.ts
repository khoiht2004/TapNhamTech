const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Tách tên theo các từ trong từ khóa (không phân biệt hoa thường) để tô đậm phần khớp */
export function splitHighlight(text: string, keyword: string) {
  const words = keyword.split(/\s+/).filter((w) => w.length >= 2).map(escapeRegExp);
  if (words.length === 0) return [{ text, match: false }];
  const pattern = new RegExp(`(${words.join("|")})`, "gi");
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({ text: part, match: words.some((w) => new RegExp(`^${w}$`, "i").test(part)) }));
}
