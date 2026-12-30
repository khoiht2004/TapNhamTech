/**
 * Danh sách quyền: nguồn duy nhất, frontend lấy qua GET /admin/roles/permissions (không copy tay).
 * Thêm quyền mới: thêm vào đây rồi gắn can("...") ở route tương ứng.
 * Tài khoản loại ADMIN luôn có đủ mọi quyền; STAFF có hợp các quyền của những vai trò được gán.
 */
export const PERMISSION_GROUPS = [
  {
    group: "Tổng quan",
    items: [{ key: "dashboard.view", label: "Xem tổng quan, doanh thu" }],
  },
  {
    group: "Đơn hàng",
    items: [
      { key: "order.view", label: "Xem đơn hàng" },
      { key: "order.update_status", label: "Xác nhận, đổi trạng thái, hủy đơn" },
      { key: "order.all_stores", label: "Xem và xử lý đơn của mọi chi nhánh" },
    ],
  },
  {
    group: "Sản phẩm & Kho",
    items: [
      { key: "product.view", label: "Xem sản phẩm, tra cứu nhanh" },
      { key: "product.edit", label: "Thêm, sửa, ẩn sản phẩm" },
      { key: "stock.adjust", label: "Sửa tồn kho" },
      { key: "stock.all_stores", label: "Sửa tồn kho mọi chi nhánh" },
      { key: "category.manage", label: "Quản lý danh mục, thương hiệu" },
    ],
  },
  {
    group: "Khuyến mãi",
    items: [
      { key: "flash_sale.manage", label: "Quản lý flash sale" },
      { key: "coupon.manage", label: "Quản lý mã giảm giá" },
    ],
  },
  {
    group: "Thanh toán",
    items: [{ key: "payment.manage", label: "Tài khoản nhận tiền, giao dịch, hoàn tiền" }],
  },
  {
    group: "Hệ thống",
    items: [
      { key: "user.view", label: "Xem người dùng" },
      { key: "user.manage", label: "Tạo, sửa, khóa người dùng, gán vai trò" },
      { key: "role.manage", label: "Tạo, sửa vai trò và quyền" },
      { key: "store.manage", label: "Thông tin cửa hàng, chi nhánh" },
      { key: "queue.manage", label: "Hàng đợi tác vụ nền" },
      { key: "audit.view", label: "Xem nhật ký thao tác" },
    ],
  },
] as const;

export type Permission = (typeof PERMISSION_GROUPS)[number]["items"][number]["key"];

export const ALL_PERMISSIONS: Permission[] = PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => i.key));

export const isPermission = (value: string): value is Permission => (ALL_PERMISSIONS as string[]).includes(value);
