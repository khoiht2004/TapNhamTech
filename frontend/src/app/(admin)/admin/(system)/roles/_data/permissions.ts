import type { Role } from "@/types";

export const ACTIONS = ["Xem", "Thêm mới", "Chỉnh sửa", "Ẩn / Khóa"] as const;
type Action = (typeof ACTIONS)[number];

const VIEW: Action[] = ["Xem"];
const VIEW_EDIT: Action[] = ["Xem", "Chỉnh sửa"];
const ALL: Action[] = [...ACTIONS];

type PermissionModule = {
  name: string;
  /** Thao tác có trong hệ thống, ô còn lại để trống */
  supported: Action[];
  roles: Partial<Record<Role, Action[]>>;
};

/** Phản ánh đúng quyền đang viết trong backend (modules/admin/admin.routes.ts). Đổi ở đó thì sửa ở đây */
export const PERMISSIONS: PermissionModule[] = [
  { name: "Dashboard", supported: VIEW, roles: { ADMIN: VIEW, STAFF: VIEW } },
  { name: "Đơn hàng & Thống kê", supported: VIEW_EDIT, roles: { ADMIN: VIEW_EDIT, STAFF: VIEW_EDIT } },
  { name: "Sản phẩm & Danh mục", supported: ALL, roles: { ADMIN: ALL, STAFF: ALL } },
  { name: "Flash Sale", supported: ALL, roles: { ADMIN: ALL, STAFF: ALL } },
  { name: "Coupon", supported: ALL, roles: { ADMIN: ALL, STAFF: ALL } },
  { name: "Người dùng", supported: ALL, roles: { ADMIN: ALL } },
  { name: "Thông tin cửa hàng", supported: ALL, roles: { ADMIN: ALL } },
];

export const ROLE_DESCRIPTION: Record<Role, string> = {
  ADMIN: "Toàn quyền: vận hành, người dùng và thông tin cửa hàng.",
  STAFF: "Vận hành hằng ngày: đơn hàng, sản phẩm, flash sale, coupon.",
  USER: "Mua hàng trên trang bán hàng, không vào được trang quản trị.",
};
