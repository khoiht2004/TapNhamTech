import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  useCreateAddressMutation,
  useGetProvincesQuery,
  useGetWardsQuery,
  useUpdateAddressMutation,
} from "@/services/address.service";
import { getErrorMessage } from "@/services/base-query";
import type { Address } from "@/types";
import { addressSchema, type AddressForm } from "@/validations/account.schema";

/** address = null → thêm mới, điền sẵn tên và SĐT của tài khoản */
export function useAddressForm(address: Address | null, onSaved: (address: Address) => void) {
  const { user } = useCurrentUser();
  const [createAddress, { isLoading: isCreating }] = useCreateAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();

  const form = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: address?.label ?? "",
      recipientName: address?.recipientName ?? user?.name ?? "",
      phone: address?.phone ?? user?.phone ?? "",
      provinceCode: address?.provinceCode ?? "",
      wardCode: address?.wardCode ?? "",
      street: address?.street ?? "",
      isDefault: address?.isDefault ?? false,
    },
  });

  const provinceCode = useWatch({ control: form.control, name: "provinceCode" });
  const provinces = useGetProvincesQuery();
  const wards = useGetWardsQuery(provinceCode || skipToken);

  const onSubmit = form.handleSubmit(async (body) => {
    try {
      const saved = address
        ? await updateAddress({ id: address.id, body }).unwrap()
        : await createAddress(body).unwrap();
      toast.success(address ? "Đã cập nhật địa chỉ" : "Đã lưu địa chỉ mới");
      onSaved(saved);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được địa chỉ"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isCreating || isUpdating,
    provinces: provinces.data ?? [],
    // currentData: đổi tỉnh thì không hiện phường của tỉnh cũ
    wards: wards.currentData ?? [],
    isLoadingWards: wards.isFetching,
    hasProvince: Boolean(provinceCode),
    resetWard: () => form.setValue("wardCode", ""),
    locationError: provinces.isError || wards.isError,
    retryLocations: () => {
      if (provinces.isError) void provinces.refetch();
      if (wards.isError) void wards.refetch();
    },
  };
}
