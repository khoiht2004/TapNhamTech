type AddressParts = { street: string; ward: string; district?: string | null; province: string };

/** "268 Lý Thường Kiệt, Phường Diên Hồng, Thành phố Hồ Chí Minh" */
export const formatAddress = ({ street, ward, district, province }: AddressParts) =>
  [street, ward, district, province].filter(Boolean).join(", ");
