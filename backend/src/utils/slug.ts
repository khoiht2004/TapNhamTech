/** "Điện thoại Samsung" → "dien-thoai-samsung" */
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Slug đã có người dùng thì thêm số: "loa", "loa-2", "loa-3"... */
export async function uniqueSlug(text: string, maxLength: number, isTaken: (slug: string) => Promise<boolean>) {
  const base = slugify(text).slice(0, maxLength - 5).replace(/-+$/, "") || "muc";
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!(await isTaken(slug))) return slug;
  }
}
