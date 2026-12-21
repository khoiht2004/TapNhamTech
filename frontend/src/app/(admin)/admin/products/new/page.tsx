import type { Metadata } from "next";
import { ProductForm } from "../_components/product-form";

export const metadata: Metadata = { title: "Thêm sản phẩm" };
export const instant = false;

export default function NewProductPage() {
  return <ProductForm product={null} />;
}
