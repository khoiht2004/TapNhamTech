"use client";

import { AdminPage } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { useEditProduct } from "../_hooks/use-edit-product";
import { ProductForm } from "./product-form";

export function EditProduct({ id }: { id: string }) {
  const { product, isReady, isError, retry } = useEditProduct(id);
  if (product && isReady) return <ProductForm key={product.id} product={product} />;

  return (
    <AdminPage title="Sửa sản phẩm" parent={{ label: "Sản phẩm & Danh mục", href: routes.adminProducts }}>
      {isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-20 text-sm text-on-surface-variant">
          Không tải được sản phẩm
          <Button variant="outline" className="h-11 px-5" onClick={retry}>
            Thử lại
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
      )}
    </AdminPage>
  );
}
