import type { Permission, AccountType } from "./auth";
import type { Pagination, Paginated } from "./catalog";
import type { CouponType } from "./coupon";
import type { Order, OrderDetail, OrderStatus } from "./order";
import type { OrderRefund } from "./payment";

/** Query chung của mọi danh sách trong trang quản trị */
type AdminListParams = { search?: string; page?: number; limit?: number };

// ─── Đơn hàng ────

export type FulfillmentStoreItem = {
  productName: string;
  variantName: string;
  sku: string;
  required: number;
  available: number;
};

export type FulfillmentStore = {
  id: string;
  name: string;
  canFulfill: boolean;
  items?: FulfillmentStoreItem[];
  missingItems: { productName: string; variantName: string; required: number; available: number }[];
};

export type AdminOrder = Order & {
  customerEmail: string;
  pickupStore?: { id: string; name: string } | null;
  fulfilledStore?: { id: string; name: string } | null;
  /** Chi nhánh đang giữ hàng cho đơn chờ xác nhận (null: đã xác nhận / đã hủy / đơn cũ) */
  reservedStore?: { id: string; name: string } | null;
  refunds: OrderRefund[];
  /** Các trạng thái được phép chuyển sang, rỗng = đơn đã kết thúc */
  nextStatuses: OrderStatus[];
};

/** GET /admin/orders/:id */
export type AdminOrderDetail = AdminOrder & {
  fulfillmentStores?: FulfillmentStore[];
  history: (OrderDetail["history"][number] & { changedBy: string | null })[];
};

export type AdminOrderListParams = AdminListParams & { status?: OrderStatus | "all" };
export type OrderStatsPeriod = "day" | "month" | "year";

/** GET /admin/orders/stats */
export type OrderStats = {
  total: number;
  pending: number;
  processing: number;
  shipping: number;
  delivered: number;
  cancelled: number;
  revenue: number;
};

// ─── Dashboard ────

/** GET /admin/dashboard */
export type DashboardOverview = {
  revenue: { current: number; previous: number };
  ordersToday: number;
  ordersToProcess: number;
  customers: { total: number; newThisWeek: number };
  lowStock: number;
  /** 7 ngày gần nhất, date = "yyyy-MM-dd" */
  chart: { date: string; revenue: number; orders: number }[];
  topProducts: {
    id: string;
    name: string;
    thumbnailUrl: string | null;
    sold: number;
    revenue: number;
  }[];
  recentOrders: AdminOrder[];
};

// ─── Sản phẩm ────

export type ProductStatus = "ACTIVE" | "DRAFT" | "HIDDEN";

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  status: ProductStatus;
  thumbnailUrl: string | null;
  category: string;
  /** SKU của phiên bản đầu tiên */
  sku: string | null;
  variantCount: number;
  minPrice: number;
  maxPrice: number;
  stock: number;
  hasLowStock: boolean;
  storeStocks?: { storeId: string; storeName: string; stock: number }[];
};

export type AdminProductListParams = AdminListParams & {
  status?: ProductStatus | "all";
  category?: string;
  brand?: string;
  store?: string;
  /** low = sắp hết, out = hết hàng */
  stock?: StockFilter;
};

export type StockFilter = "low" | "out";

export type VariantStoreInventory = {
  storeId: string;
  storeName: string;
  stock: number;
};

type AdminVariant = {
  id: string;
  sku: string;
  name: string;
  price: number;
  salePrice: number | null;
  stock: number;
  inventories?: VariantStoreInventory[];
  isActive: boolean;
};

/** GET /admin/products/:id */
export type AdminProductDetail = {
  id: string;
  name: string;
  slug: string;
  status: ProductStatus;
  shortDescription: string | null;
  /** HTML */
  description: string | null;
  categoryId: string;
  brandId: string | null;
  images: { id: string; url: string }[];
  specs: { label: string; value: string }[];
  variants: AdminVariant[];
};

/** GET /admin/products/spec-labels. isCommon = ít nhất một nửa sản phẩm cùng danh mục có */
export type SpecLabel = { label: string; isCommon: boolean };

/** POST /admin/products, PUT /admin/products/:id */
/** PATCH /admin/products/:id/stock: chỉ đổi tồn kho từng chi nhánh */
export type AdjustStockBody = {
  variants: {
    id: string;
    inventories: { storeId: string; stock: number; loadedStock: number }[];
  }[];
  stockNote?: string;
};

export type SaveProductBody = {
  name: string;
  categoryId: string;
  brandId: string | null;
  shortDescription: string;
  description: string;
  status: ProductStatus;
  images: { id?: string; url: string }[];
  specs: { label: string; value: string }[];
  /** loadedStock = tồn kho lúc mở form, server chỉ cộng/trừ phần chênh lệch */
  variants: (Omit<AdminVariant, "id" | "inventories" | "stock"> & {
    id?: string;
    stock?: number;
    loadedStock: number;
    inventories?: { storeId: string; stock: number; loadedStock: number }[];
  })[];
  /** Lý do điều chỉnh tồn kho, ghi vào lịch sử kho */
  stockNote?: string;
};

export type QuickLookupItem = {
  id: string;
  sku: string;
  name: string;
  price: number;
  salePrice: number | null;
  sellingPrice: number;
  stock: number;
  isActive: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    status: ProductStatus;
    thumbnailUrl: string | null;
    category: string;
    brand: string | null;
  };
  inventories: VariantStoreInventory[];
};

export type StockReason =
  "INITIAL" | "ORDER" | "ORDER_CONFIRMED" | "ORDER_RELEASE" | "ADMIN_ADJUST";

/** GET /admin/products/:id/stock-movements */
export type StockMovement = {
  id: string;
  change: number;
  stockAfter: number;
  reason: StockReason;
  note: string | null;
  createdAt: string;
  variant: { id: string; sku: string; name: string };
  store?: { id: string; name: string } | null;
  order: { id: string; code: string } | null;
  /** Tên hoặc email người thao tác */
  actor: string | null;
};

export type StockMovementParams = { productId: string; variant?: string; page: number };

export type AdminBrand = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  isActive: boolean;
  productCount: number;
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  isActive: boolean;
  /** null = danh mục gốc */
  parentId: string | null;
  productCount: number;
};

// ─── Flash sale ────

export type FlashSaleStatus = "running" | "upcoming" | "ended" | "paused";

export type FlashSaleItem = {
  id: string;
  productName: string;
  variantName: string;
  sku: string;
  thumbnailUrl: string | null;
  /** Giá gốc */
  price: number;
  /** Giá đang bán khi không có flash sale */
  sellingPrice: number;
  salePrice: number;
  quantity: number;
  soldCount: number;
  stock: number;
  isSelling: boolean;
};

export type FlashSale = {
  id: string;
  name: string;
  /** Hiện trên thanh promo đầu trang khi đợt đang chạy */
  description: string | null;
  /** ISO */
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  status: FlashSaleStatus;
  items: FlashSaleItem[];
};

export type SaveFlashSaleBody = {
  name: string;
  description: string;
  startsAt: string;
  endsAt: string;
};

/** GET /admin/products/variants?search= */
export type VariantOption = {
  id: string;
  sku: string;
  name: string;
  productName: string;
  thumbnailUrl: string | null;
  price: number;
  sellingPrice: number;
  stock: number;
};

// ─── Coupon ────

export type CouponAudience = "ALL" | "NEW_CUSTOMER";
export type CouponStatus = "running" | "upcoming" | "ended" | "paused" | "used_up";

export type AdminCoupon = {
  id: string;
  code: string;
  description: string | null;
  type: CouponType;
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  /** null = không giới hạn */
  usageLimit: number | null;
  perUserLimit: number;
  usedCount: number;
  audience: CouponAudience;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  status: CouponStatus;
};

export type CouponFilter = Exclude<CouponStatus, "used_up"> | "all";

export type AdminCouponList = Paginated<AdminCoupon> & {
  stats: { total: number; running: number; usedThisMonth: number; totalDiscount: number };
};

export type AdminCouponListParams = AdminListParams & { status?: CouponFilter };

export type SaveCouponBody = Pick<
  AdminCoupon,
  | "code"
  | "type"
  | "value"
  | "minOrderValue"
  | "maxDiscount"
  | "usageLimit"
  | "perUserLimit"
  | "audience"
> & {
  description: string;
  /** "yyyy-MM-dd", áp dụng hết ngày kết thúc */
  startDate: string;
  endDate: string;
};

// ─── Người dùng ────

export type UserGroup = "all" | "staff" | "customer" | "locked";

export type AdminUser = {
  id: string;
  email: string;
  accountType: AccountType;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  /** Chỉ tính đơn đã giao thành công */
  orderCount: number;
  totalSpent: number;
  /** Vai trò (isSystem = "Quản trị viên") và chi nhánh được gán */
  roles: { id: string; name: string; isSystem: boolean }[];
  stores: { id: string; name: string }[];
};

export type AdminUserList = {
  items: AdminUser[];
  pagination: Pagination;
  stats: { all: number; staff: number; customer: number; locked: number; newThisMonth: number };
};

export type AdminUserListParams = AdminListParams & { group?: UserGroup };
export type UpdateUserBody = {
  name: string;
  phone: string;
  /** Không chọn vai trò nào = Khách hàng */
  roleIds: string[];
  storeIds: string[];
};

/** GET /admin/roles/permissions */
export type PermissionGroup = { group: string; items: { key: Permission; label: string }[] };

/** GET /admin/roles */
export type StaffRole = {
  id: string;
  name: string;
  description: string | null;
  /** "Quản trị viên": chỉ hiển thị, tài khoản loại Quản trị luôn đủ quyền */
  isSystem: boolean;
  createdAt: string;
  permissions: Permission[];
  memberCount: number;
};

export type SaveRoleBody = { name: string; description: string | null; permissions: Permission[] };
export type CreateUserBody = UpdateUserBody & { email: string; password: string };
