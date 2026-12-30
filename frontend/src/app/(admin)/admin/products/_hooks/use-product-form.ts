import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import {
  useCreateProductMutation,
  useGetAdminBrandsQuery,
  useGetAdminCategoriesQuery,
  useAdjustProductStockMutation,
  useUpdateProductMutation,
} from "@/services/admin-product.service";
import { useCan } from "@/hooks/use-can";
import { useGetStoreInfoQuery } from "@/services/store.service";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import type { AdjustStockBody, AdminProductDetail, SaveProductBody } from "@/types";
import {
  productSchema,
  type ProductFormInput,
  type ProductFormOutput,
} from "@/validations/admin.schema";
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

function toFormValues(
  product: AdminProductDetail | null,
  stores: { id: string; name: string }[] = [],
): ProductFormInput {
  const emptyInventories = stores.map((s) => ({
    storeId: s.id,
    storeName: s.name,
    stock: 0,
    loadedStock: 0,
  }));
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
      variants: [{ ...EMPTY_VARIANT, name: "Mặc định", inventories: emptyInventories }],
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
    variants: product.variants.map(({ id, inventories, ...v }) => ({
      ...v,
      variantId: id,
      loadedStock: v.stock,
      inventories:
        inventories?.map((inv) => ({ ...inv, loadedStock: inv.stock })) ?? emptyInventories,
    })),
    stockNote: "",
  };
}

const toBody = ({
  brandId,
  images,
  specs,
  variants,
  stockNote,
  ...rest
}: ProductFormOutput): SaveProductBody => ({
  ...rest,
  stockNote: stockNote || undefined,
  brandId: brandId === NO_BRAND ? null : brandId,
  images: images.map(({ imageId, url }) => ({ id: imageId || undefined, url })),
  specs: specs.filter((s) => s.value),
  variants: variants.map(({ variantId, inventories, stock, ...v }) => ({
    ...v,
    id: variantId || undefined,
    stock: inventories?.length ? inventories.reduce((sum, i) => sum + i.stock, 0) : stock,
    ...(inventories?.length && {
      inventories: inventories.map(({ storeId, stock: s, loadedStock }) => ({
        storeId,
        stock: s,
        loadedStock,
      })),
    }),
  })),
});

/** Chỉ các ô tồn kho đã đổi, cho người có stock.adjust nhưng không có product.edit */
const toStockBody = ({ variants, stockNote }: ProductFormOutput): AdjustStockBody => ({
  stockNote: stockNote || undefined,
  variants: variants.flatMap(({ variantId, inventories }) => {
    const changed = (inventories ?? []).filter((i) => i.stock !== i.loadedStock);
    return variantId && changed.length
      ? [
          {
            id: variantId,
            inventories: changed.map(({ storeId, stock, loadedStock }) => ({
              storeId,
              stock,
              loadedStock,
            })),
          },
        ]
      : [];
  }),
});

/** product = null → thêm mới */
export function useProductForm(product: AdminProductDetail | null) {
  const router = useRouter();
  const categories = useGetAdminCategoriesQuery();
  const brands = useGetAdminBrandsQuery();
  const { data: storeInfo } = useGetStoreInfoQuery();
  const stores = useMemo(() => storeInfo?.stores ?? [], [storeInfo?.stores]);
  const [create, { isLoading: isCreating }] = useCreateProductMutation();
  const [update, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [adjustStock, { isLoading: isAdjusting }] = useAdjustProductStockMutation();
  const { can, ownsStore } = useCan();
  const canEdit = can("product.edit");
  /** Ô tồn kho của chi nhánh này có được sửa không */
  const canEditStock = (storeId: string) =>
    can("stock.adjust") && ownsStore(storeId, "stock.all_stores");

  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product, stores),
  });
  const variants = useFieldArray({ control: form.control, name: "variants" });
  const [isSpecsOpen, setSpecsOpen] = useState(false);

  // Khi danh sách chi nhánh tải xong ở chế độ thêm mới, điền sẵn danh sách chi nhánh cho các variant chưa có
  useEffect(() => {
    if (stores.length === 0) return;
    const currentVariants = form.getValues("variants");
    currentVariants.forEach((v, idx) => {
      if (!v.inventories || v.inventories.length === 0) {
        form.setValue(
          `variants.${idx}.inventories`,
          stores.map((s) => ({ storeId: s.id, storeName: s.name, stock: 0, loadedStock: 0 })),
        );
      }
    });
  }, [stores, form]);

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        if (product && !canEdit) {
          const body = toStockBody(values);
          if (body.variants.length === 0) {
            toast.info("Chưa có thay đổi tồn kho nào");
            return;
          }
          form.reset(
            toFormValues(await adjustStock({ id: product.id, body }).unwrap(), stores),
            KEEP_FIELDS,
          );
          toast.success("Đã lưu tồn kho");
        } else if (product) {
          // Nạp lại form: phiên bản mới đã có id, tồn kho là số mới nhất
          form.reset(
            toFormValues(await update({ id: product.id, body: toBody(values) }).unwrap(), stores),
            KEEP_FIELDS,
          );
          toast.success("Đã lưu sản phẩm");
        } else {
          const created = await create(toBody(values)).unwrap();
          toast.success("Đã thêm sản phẩm", { description: created.name });
          // Next giữ lại trang cũ trong bộ nhớ: lần sau mở "Thêm sản phẩm" phải là form trống
          form.reset(toFormValues(null, stores), KEEP_FIELDS);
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
    isSaving: isCreating || isUpdating || isAdjusting,
    canEdit,
    canEditStock,
    canAdjustStock: can("stock.adjust"),
    isSpecsOpen,
    setSpecsOpen,
    variants: variants.fields,
    addVariant: () =>
      variants.append({
        ...EMPTY_VARIANT,
        inventories: stores.map((s) => ({
          storeId: s.id,
          storeName: s.name,
          stock: 0,
          loadedStock: 0,
        })),
      }),
    /** Chỉ bỏ được phiên bản chưa lưu. Phiên bản đã lưu thì tắt bán vì đơn cũ còn dùng */
    removeVariant: variants.remove,
    categoryOptions: toCategoryTree(categories.data ?? []).flatMap((root) => [
      { code: root.id, name: root.name },
      ...root.children.map((child) => ({ code: child.id, name: `${root.name} › ${child.name}` })),
    ]),
    brandOptions: [
      { code: NO_BRAND, name: "Không có thương hiệu" },
      ...(brands.data ?? []).map(({ id, name, isActive }) => ({
        code: id,
        name: isActive ? name : `${name} (đang ẩn)`,
      })),
    ],
  };
}

export type ProductFormState = ReturnType<typeof useProductForm>;
