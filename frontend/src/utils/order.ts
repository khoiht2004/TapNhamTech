/** "Laptop ASUS ROG + 2 sản phẩm khác" */
export function summarizeItems(items: { productName: string }[]) {
  const [first, ...rest] = items;
  if (!first) return "";
  return rest.length > 0 ? `${first.productName} + ${rest.length} sản phẩm khác` : first.productName;
}
