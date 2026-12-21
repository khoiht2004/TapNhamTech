import { useState } from "react";
import { useGetAdminProductQuery } from "@/services/admin-product.service";

/** Form lấy giá trị ban đầu đúng 1 lần → phải chờ số tồn kho mới nhất, không dùng bản cache cũ */
export function useEditProduct(id: string) {
  const { currentData, isFetching, isError, refetch } = useGetAdminProductQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const [readyId, setReadyId] = useState<string | null>(null);
  // Đã sẵn sàng thì các lần tải lại sau (khi lưu) không gỡ form đang mở
  if (currentData && !isFetching && readyId !== id) setReadyId(id);

  return { product: currentData, isReady: readyId === id, isError: isError && !currentData, retry: () => void refetch() };
}
