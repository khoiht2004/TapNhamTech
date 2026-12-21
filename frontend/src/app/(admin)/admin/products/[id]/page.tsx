import type { Metadata } from "next";
import { Suspense } from "react";
import { EditProduct } from "../_components/edit-product";

export const metadata: Metadata = { title: "Sửa sản phẩm" };
export const instant = false;

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return <Suspense>{params.then(({ id }) => <EditProduct key={id} id={id} />)}</Suspense>;
}
