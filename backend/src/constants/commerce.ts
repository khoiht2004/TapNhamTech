/** Số lượng tối đa của 1 phiên bản trong 1 đơn */
export const MAX_QUANTITY_PER_LINE = 10;

export const FREE_SHIPPING_FROM = 500_000;
export const SHIPPING_FEE = 30_000;

export const MAX_ADDRESSES_PER_USER = 20;

/** Chi nhánh cho khách đến lấy hàng. Chưa có trang quản trị chi nhánh nên khai báo tĩnh */
export const STORES = [
  {
    id: "quan-10",
    name: "Cửa hàng TNT Quận 10",
    street: "268 Lý Thường Kiệt",
    ward: "Phường Diên Hồng",
    province: "Thành phố Hồ Chí Minh",
  },
  {
    id: "ha-noi",
    name: "Cửa hàng TNT Hà Nội",
    street: "120 Thái Hà",
    ward: "Phường Đống Đa",
    province: "Thành phố Hà Nội",
  },
] as const;
