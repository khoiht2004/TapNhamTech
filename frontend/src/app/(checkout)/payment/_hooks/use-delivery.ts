import { skipToken } from "@reduxjs/toolkit/query/react";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGetAddressesQuery } from "@/services/address.service";
import { useGetStoresQuery } from "@/services/order.service";
import type { Address, DeliveryMethod } from "@/types";

/** Hình thức nhận hàng + địa chỉ/cửa hàng đang chọn */
export function useDelivery() {
  const { user } = useCurrentUser();
  const [method, setMethod] = useState<DeliveryMethod>("HOME");
  const [pickedAddressId, setPickedAddressId] = useState<string | null>(null);
  const [pickedStoreId, setPickedStoreId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState<null | "new" | Address>(null);

  const addressQuery = useGetAddressesQuery(user?.id ?? skipToken);
  const storeQuery = useGetStoresQuery(undefined, { skip: method !== "STORE" });
  const addresses = addressQuery.data ?? [];
  const stores = storeQuery.data ?? [];

  // Chưa chọn gì → tự lấy địa chỉ mặc định trong sổ địa chỉ
  const address =
    addresses.find((a) => a.id === pickedAddressId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0] ??
    null;
  const store = stores.find((s) => s.id === pickedStoreId) ?? stores[0] ?? null;
  const mustAddAddress = addressQuery.isSuccess && addresses.length === 0;

  return {
    method,
    setMethod,
    addresses,
    address,
    pickAddress: setPickedAddressId,
    isLoadingAddresses: addressQuery.isLoading,
    isError: method === "HOME" ? addressQuery.isError : storeQuery.isError,
    retry: () => void (method === "HOME" ? addressQuery.refetch() : storeQuery.refetch()),
    mustAddAddress,
    /** Địa chỉ đang sửa; null khi đang thêm mới */
    editingAddress: formOpen === "new" ? null : formOpen,
    isFormOpen: mustAddAddress || formOpen !== null,
    openNewForm: () => setFormOpen("new"),
    openEditForm: () => setFormOpen(address),
    closeForm: () => setFormOpen(null),
    onAddressSaved: (saved: Address) => {
      setPickedAddressId(saved.id);
      setFormOpen(null);
    },
    stores,
    store,
    pickStore: setPickedStoreId,
  };
}
