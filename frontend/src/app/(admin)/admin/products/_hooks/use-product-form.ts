import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import {
  useCreateProductMutation,
  useGetAdminBrandsQuery,
  useGetAdminCategoriesQuery,
  useUpdateProductMutation,
} from "@/services/admin-product.service";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import type { AdminProductDetail, SaveProductBody } from "@/types";
import { productSchema, type ProductFormInput, type ProductFormOutput } from "@/validations/admin.schema";
import { toCategoryTree } from "./use-categories";

/** Radix Select không nhận giá trị rỗng */
const NO_BRAND = "none";

const EMPTY_VARIANT: ProductFormInput["variants"][number] = {
  variantId: "",
  sku: "",
  name: "",
  price: null,
  salePrice: null,
  stock: 0,
  loadedStock: 0,
  isActive: true,
};

function toFormValues(product: AdminProductDetail | null): ProductFormInput {
  if (!product) {
    return {
      name: "",
      categoryId: "",
      brandId: NO_BRAND,
      shortDescription: "",
      description: "",
      status: "ACTIVE",
      images: [],
      specs: [],
      variants: [{ ...EMPTY_VARIANT, name: "Mặc định" }],
      stockNote: "",
    };
  }
  return {
    name: product.name,
    categoryId: product.categoryId,
    brandId: product.brandId ?? NO_BRAND,
    shortDescription: product.shortDescription ?? "",
    description: product.description ?? "",
    status: product.status,
    images: product.images.map(({ id, url }) => ({ imageId: id, url })),
    specs: product.specs,
    variants: product.variants.map(({ id, ...v }) => ({ ...v, variantId: id, loadedStock: v.stock })),
    stockNote: "",
  };
}

const toBody = ({ brandId, images, specs, variants, stockNote, ...rest }: ProductFormOutput): SaveProductBody => ({
  ...rest,
  stockNote: stockNote || undefined,
  brandId: brandId === NO_BRAND ? null : brandId,
  images: images.map(({ imageId, url }) => ({ id: imageId || undefined, url })),
  specs: specs.filter((s) => s.value),
  variants: variants.map(({ variantId, ...v }) => ({ ...v, id: variantId || undefined })),
});

/** product = null → thêm mới */
export function useProductForm(product: AdminProductDetail | null) {
  const router = useRouter();
  const categories = useGetAdminCategoriesQuery();
  const brands = useGetAdminBrandsQuery();
  const [create, { isLoading: isCreating }] = useCreateProductMutation();
  const [update, { isLoading: isUpdating }] = useUpdateProductMutation();

  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
  });
  const variants = useFieldArray({ control: form.control, name: "variants" });
  const [isSpecsOpen, setSpecsOpen] = useState(false);

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        if (product) {
          // Nạp lại form: phiên bản mới đã có id, tồn kho là số mới nhất
          form.reset(toFormValues(await update({ id: product.id, body: toBody(values) }).unwrap()), KEEP_FIELDS);
          toast.success("Đã lưu sản phẩm");
        } else {
          const created = await create(toBody(values)).unwrap();
          toast.success("Đã thêm sản phẩm", { description: created.name });
          // Next giữ lại trang cũ trong bộ nhớ: lần sau mở "Thêm sản phẩm" phải là form trống
          form.reset(toFormValues(null), KEEP_FIELDS);
          router.replace(routes.adminProduct(created.id));
        }
      } catch (error) {
        toast.error(getErrorMessage(error, "Không lưu được sản phẩm"));
      }
    },
    (errors) => {
      // Thông số nằm trong ngăn kéo đang đóng: mở ra để thấy dòng bị lỗi
      if (errors.specs) setSpecsOpen(true);
      toast.error("Một số ô chưa hợp lệ, vui lòng kiểm tra lại");
    },
  );

  return {
    form,
    onSubmit,
    isSaving: isCreating || isUpdating,
    isSpecsOpen,
    setSpecsOpen,
    variants: variants.fields,
    addVariant: () => variants.append(EMPTY_VARIANT),
    /** Chỉ bỏ được phiên bản chưa lưu. Phiên bản đã lưu thì tắt bán vì đơn cũ còn dùng */
    removeVariant: variants.remove,
    categoryOptions: toCategoryTree(categories.data ?? []).flatMap((root) => [
      { code: root.id, name: root.name },
      ...root.children.map((child) => ({ code: child.id, name: `${root.name} › ${child.name}` })),
    ]),
    brandOptions: [
      { code: NO_BRAND, name: "Không có thương hiệu" },
      ...(brands.data ?? []).map(({ id, name, isActive }) => ({ code: id, name: isActive ? name : `${name} (đang ẩn)` })),
    ],
  };
}

export type ProductFormState = ReturnType<typeof useProductForm>;
