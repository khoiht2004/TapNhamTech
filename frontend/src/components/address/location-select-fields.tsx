"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { SelectField } from "@/components/form/select-field";
import type { LocationOptions } from "@/hooks/use-location-options";

type LocationValues = FieldValues & { provinceCode: string; wardCode: string };

type LocationSelectFieldsProps<T extends LocationValues> = {
  control: Control<T>;
  location: LocationOptions;
  onProvinceChange: () => void;
};

/** 2 ô chọn Tỉnh / Phường, phường khóa cho tới khi chọn tỉnh xong */
export function LocationSelectFields<T extends LocationValues>({
  control,
  location,
  onProvinceChange,
}: LocationSelectFieldsProps<T>) {
  const { provinces, wards, hasProvince, isLoadingWards } = location;
  return (
    <>
      <SelectField
        control={control}
        name={"provinceCode" as FieldPath<T>}
        label="Tỉnh / Thành phố *"
        placeholder="Chọn tỉnh / thành phố"
        options={provinces}
        onValueChange={onProvinceChange}
      />
      <SelectField
        control={control}
        name={"wardCode" as FieldPath<T>}
        label="Phường / Xã *"
        placeholder={!hasProvince ? "Chọn tỉnh / thành trước" : isLoadingWards ? "Đang tải..." : "Chọn phường / xã"}
        options={wards}
        disabled={!hasProvince || isLoadingWards}
      />
    </>
  );
}
