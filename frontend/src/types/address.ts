export type LocationOption = { code: string; name: string };

/** GET /addresses */
export type Address = {
  id: string;
  label: string | null;
  recipientName: string;
  phone: string;
  province: string;
  ward: string;
  street: string;
  provinceCode: string | null;
  wardCode: string | null;
  isDefault: boolean;
};
