/**
 * Seed dữ liệu mẫu cho Tạp Nham Tech.
 *   npm run db:seed
 *
 * CẢNH BÁO: xóa sạch toàn bộ dữ liệu cũ (user, sản phẩm, đơn hàng...) rồi tạo lại.
 * Dữ liệu catalog (tên, giá, thông số, ảnh) lấy từ CellphoneS: prisma/seed-data/catalog.json
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import bcrypt from "bcrypt";
import { prisma } from "@src/lib/prisma.js";
import { recalcProductRatings } from "@src/modules/catalog/product-rating.js";
import { linkAddressCodes, loadLocations } from "./locations.js";
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@generated/prisma/client.js";

/** Logo lấy từ Wikimedia Commons, đã upload lên Cloudinary (tap_nham_tech/brands). Tên hãng → link ảnh */
const brandLogos: Record<string, string> = JSON.parse(
  readFileSync(
    new URL("./seed-data/brand-logos.json", import.meta.url),
    "utf8",
  ),
);

// ─── Types của catalog.json ───────────────────────────────────────────────────
type SeedVariant = {
  name: string;
  sku: string;
  storage: string | null;
  color: [string, string | null] | null;
  price: number;
  salePrice: number | null;
  stock: number;
  isActive: boolean;
};
type SeedProduct = {
  category: string;
  name: string;
  slug: string;
  brand: string | null;
  series: string | null;
  shortDescription: string;
  description: string;
  specs: { label: string; value: string }[];
  filters: Record<string, string[]>;
  images: string[];
  thumbnailUrl: string;
  status: "ACTIVE" | "DRAFT" | "HIDDEN";
  createdDaysAgo: number;
  variants: SeedVariant[];
};
type SeedCategory = {
  key?: string;
  name: string;
  slug: string;
  parent: string | null;
  sortOrder: number;
  description?: string;
};
type Catalog = {
  categories: SeedCategory[];
  products: SeedProduct[];
  filters: Record<string, string>;
};

const catalog = JSON.parse(
  readFileSync(new URL("./seed-data/catalog.json", import.meta.url), "utf8"),
) as Catalog;

// ─── Random cố định (chạy lại ra cùng kết quả) ───────────────────────────────
let s = 2026;
const rand = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]!;
const daysAgo = (d: number, h = 0) =>
  new Date(Date.now() - d * 86_400_000 - h * 3_600_000);
const slugify = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const log = (msg: string) => console.log(`  ✓ ${msg}`);

const PASSWORD = "TapNham@123";

// ─── 0. Xóa dữ liệu cũ (thứ tự con → cha) ────────────────────────────────────
/**
 * Xóa dữ liệu mẫu. GIỮ lại: tài khoản nhận tiền (bank_accounts), chi nhánh & thông tin cửa hàng,
 * vai trò (roles, role_permissions), địa giới hành chính
 */
async function reset() {
  await prisma.refundRequest.deleteMany();
  await prisma.bankTransaction.deleteMany();
  await prisma.notificationRead.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.storeInventory.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.review.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.variantAttributeValue.deleteMany();
  await prisma.productAttributeValue.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.productSeries.deleteMany();
  await prisma.categoryAttribute.deleteMany();
  await prisma.attributeValue.deleteMany();
  await prisma.attribute.deleteMany();
  await prisma.category.updateMany({ data: { parentId: null } });
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.revokedToken.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.queue.deleteMany();
  log("Đã xóa dữ liệu cũ");
}

// ─── 1. Tài khoản ────────────────────────────────────────────────────────────
const ACCOUNTS = [
  {
    email: "admin@tapnhamtech.vn",
    type: "ADMIN",
    fullName: "Nguyễn Quản Trị",
    phone: "0901000001",
  },
  {
    email: "nhanvien1@tapnhamtech.vn",
    type: "STAFF",
    fullName: "Trần Thị Thu Hà",
    phone: "0901000002",
  },
  {
    email: "nhanvien2@tapnhamtech.vn",
    type: "STAFF",
    fullName: "Lê Minh Khoa",
    phone: "0901000003",
  },
  {
    email: "khachhang1@gmail.com",
    type: "USER",
    fullName: "Phạm Gia Bảo",
    phone: "0912345678",
  },
  {
    email: "khachhang2@gmail.com",
    type: "USER",
    fullName: "Võ Ngọc Ánh",
    phone: "0987654321",
  },
  {
    email: "khachhang3@gmail.com",
    type: "USER",
    fullName: "Đặng Quốc Huy",
    phone: "0934567890",
  },
] as const;

const ADDRESSES = [
  {
    province: "Thành phố Hà Nội",
    ward: "Phường Cầu Giấy",
    street: "Số 12 ngõ 68 Trần Thái Tông",
  },
  {
    province: "Thành phố Hà Nội",
    ward: "Phường Hoàn Kiếm",
    street: "45 Hàng Bài",
  },
  {
    province: "Thành phố Hồ Chí Minh",
    ward: "Phường Bến Thành",
    street: "120 Lê Lợi",
  },
  {
    province: "Thành phố Hồ Chí Minh",
    ward: "Phường Thủ Đức",
    street: "25 Võ Văn Ngân",
  },
  {
    province: "Thành phố Đà Nẵng",
    ward: "Phường Hải Châu",
    street: "88 Bạch Đằng",
  },
  {
    province: "Thành phố Hải Phòng",
    ward: "Phường Lê Chân",
    street: "16 Tô Hiệu",
  },
];

/** Vai trò có sẵn từ migration: loại tài khoản suy ra từ vai trò, khách hàng không có vai trò */
const ROLE_OF = { ADMIN: "roleadmin000", STAFF: "rolestaff000" } as const;

async function seedUsers() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const roles = await prisma.role.findMany({
    where: { publicId: { in: Object.values(ROLE_OF) } },
    select: { id: true, publicId: true },
  });
  if (roles.length !== 2)
    throw new Error(
      "Thiếu vai trò mặc định, hãy chạy prisma migrate deploy trước",
    );
  const roleId = (type: keyof typeof ROLE_OF) =>
    roles.find((r) => r.publicId === ROLE_OF[type])!.id;
  // Mỗi nhân viên thuộc 1 chi nhánh (lần lượt theo thứ tự chi nhánh)
  const stores = await prisma.store.findMany({
    orderBy: { id: "asc" },
    select: { id: true },
  });
  let staffIdx = 0;
  const users = [];
  for (const [i, a] of ACCOUNTS.entries()) {
    const user = await prisma.user.create({
      data: {
        email: a.email,
        password: hash,
        isVerified: true,
        ...(a.type !== "USER" && {
          roles: { create: { roleId: roleId(a.type) } },
        }),
        ...(a.type === "STAFF" &&
          stores.length > 0 && {
            stores: {
              create: { storeId: stores[staffIdx++ % stores.length]!.id },
            },
          }),
        createdAt: daysAgo(420 - i * 30),
        profile: {
          create: {
            fullName: a.fullName,
            phone: a.phone,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(a.fullName)}&background=random&size=256`,
            address:
              a.type === "USER"
                ? `${ADDRESSES[i]!.street}, ${ADDRESSES[i]!.ward}, ${ADDRESSES[i]!.province}`
                : null,
          },
        },
      },
    });
    users.push({ ...user, type: a.type, fullName: a.fullName, phone: a.phone });
  }
  const customers = users.filter((u) => u.type === "USER");
  for (const [i, u] of customers.entries()) {
    const home = ADDRESSES[i * 2]!;
    const office = ADDRESSES[i * 2 + 1]!;
    await prisma.address.createMany({
      data: [
        {
          userId: u.id,
          label: "Nhà riêng",
          recipientName: u.fullName,
          phone: u.phone,
          ...home,
          isDefault: true,
        },
        {
          userId: u.id,
          label: "Công ty",
          recipientName: `${u.fullName} (công ty)`,
          phone: u.phone,
          ...office,
          isDefault: false,
        },
      ],
    });
  }
  log(
    `${users.length} tài khoản (1 admin, 2 staff, ${customers.length} khách) – mật khẩu: ${PASSWORD}`,
  );
  return { users, customers, staff: users.filter((u) => u.type !== "USER") };
}

// ─── 2. Danh mục, thương hiệu, dòng sản phẩm, tiêu chí ───────────────────────
async function seedCatalogBase() {
  const catBySlug = new Map<string, number>();
  const catByKey = new Map<string, number>();
  for (const c of catalog.categories) {
    const created = await prisma.category.create({
      data: {
        name: c.name,
        slug: c.slug,
        description: c.description ?? `Danh mục ${c.name} tại Tạp Nham Tech`,
        sortOrder: c.sortOrder,
        parentId: c.parent ? catBySlug.get(c.parent)! : null,
        imageUrl: null,
      },
    });
    catBySlug.set(c.slug, created.id);
    if (c.key) catByKey.set(c.key, created.id);
  }
  // Ảnh đại diện danh mục = ảnh sản phẩm đầu tiên
  for (const [key, id] of catByKey) {
    const first = catalog.products.find((p) => p.category === key);
    if (first)
      await prisma.category.update({
        where: { id },
        data: { imageUrl: first.thumbnailUrl },
      });
  }
  log(`${catalog.categories.length} danh mục (${catByKey.size} danh mục con)`);

  const brandNames = [
    ...new Set(
      catalog.products.map((p) => p.brand).filter((b): b is string => !!b),
    ),
  ];
  const brandMap = new Map<string, number>();
  for (const name of brandNames) {
    const b = await prisma.brand.create({
      data: { name, slug: slugify(name), logoUrl: brandLogos[name] ?? null },
    });
    brandMap.set(name, b.id);
  }
  log(`${brandMap.size} thương hiệu`);

  const seriesMap = new Map<string, number>();
  let sortOrder = 0;
  for (const p of catalog.products) {
    if (!p.series || seriesMap.has(p.series)) continue;
    const sr = await prisma.productSeries.create({
      data: {
        name: p.series,
        slug: slugify(p.series),
        sortOrder: sortOrder++,
        brandId: p.brand ? (brandMap.get(p.brand) ?? null) : null,
        categoryId: catByKey.get(p.category)!,
      },
    });
    seriesMap.set(p.series, sr.id);
  }
  log(`${seriesMap.size} dòng sản phẩm`);

  // Tiêu chí VARIANT: bộ nhớ + màu sắc
  const storage = await prisma.attribute.create({
    data: {
      code: "storage",
      name: "Bộ nhớ trong",
      scope: "VARIANT",
      sortOrder: 0,
    },
  });
  const color = await prisma.attribute.create({
    data: {
      code: "color",
      name: "Màu sắc",
      scope: "VARIANT",
      displayType: "COLOR",
      sortOrder: 1,
    },
  });
  const toGB = (v: string) => {
    const last = v.split("/").pop()!;
    const n = parseFloat(last);
    return /TB/i.test(last) ? n * 1024 : n;
  };

  // value của tiêu chí: Map<attrCode, Map<slug, valueId>>
  const valueIds = new Map<string, Map<string, number>>();
  const attrIds = new Map<string, number>([
    ["storage", storage.id],
    ["color", color.id],
  ]);
  const ensureValue = async (
    code: string,
    value: string,
    extra: { colorHex?: string | null; sortOrder?: number } = {},
  ) => {
    const map = valueIds.get(code) ?? new Map<string, number>();
    valueIds.set(code, map);
    const slug = slugify(value) || "khac";
    const found = map.get(slug);
    if (found) return found;
    const v = await prisma.attributeValue.create({
      data: {
        attributeId: attrIds.get(code)!,
        value,
        slug,
        colorHex: extra.colorHex ?? null,
        sortOrder: extra.sortOrder ?? map.size,
      },
    });
    map.set(slug, v.id);
    return v.id;
  };
  const storages = [
    ...new Set(
      catalog.products
        .flatMap((p) => p.variants.map((v) => v.storage))
        .filter((x): x is string => !!x),
    ),
  ].sort((a, b) => toGB(a) - toGB(b));
  for (const [i, st] of storages.entries())
    await ensureValue("storage", st, { sortOrder: i });

  // Tiêu chí PRODUCT
  let order = 2;
  for (const [code, name] of Object.entries(catalog.filters)) {
    if (!catalog.products.some((p) => p.filters[code]?.length)) continue;
    const a = await prisma.attribute.create({
      data: { code, name, scope: "PRODUCT", sortOrder: order++ },
    });
    attrIds.set(code, a.id);
  }
  log(`${attrIds.size} tiêu chí lọc`);

  return { catByKey, brandMap, seriesMap, attrIds, ensureValue };
}

// ─── 3. Sản phẩm ─────────────────────────────────────────────────────────────
async function seedProducts(base: Awaited<ReturnType<typeof seedCatalogBase>>) {
  const { catByKey, brandMap, seriesMap, attrIds, ensureValue } = base;
  const catAttrs = new Map<number, Set<string>>(); // categoryId → attr codes dùng trong danh mục
  let variantCount = 0;

  for (const [idx, p] of catalog.products.entries()) {
    const categoryId = catByKey.get(p.category)!;
    const codes = catAttrs.get(categoryId) ?? new Set<string>();
    catAttrs.set(categoryId, codes);

    const productValues: number[] = [];
    for (const [code, values] of Object.entries(p.filters)) {
      if (!attrIds.has(code)) continue;
      codes.add(code);
      for (const v of values) productValues.push(await ensureValue(code, v));
    }

    const variants = [];
    for (const [i, v] of p.variants.entries()) {
      const links: { attributeId: number; attributeValueId: number }[] = [];
      if (v.storage) {
        codes.add("storage");
        links.push({
          attributeId: attrIds.get("storage")!,
          attributeValueId: await ensureValue("storage", v.storage),
        });
      }
      if (v.color) {
        codes.add("color");
        links.push({
          attributeId: attrIds.get("color")!,
          attributeValueId: await ensureValue("color", v.color[0], {
            colorHex: v.color[1],
          }),
        });
      }
      variants.push({
        sku: v.sku,
        name: v.name,
        price: v.price,
        salePrice: v.salePrice,
        stock: Math.max(0, v.stock),
        isActive: v.isActive,
        sortOrder: i,
        attributeValues: { create: links },
      });
    }

    const createdAt = daysAgo(p.createdDaysAgo, int(0, 23));
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        shortDescription: p.shortDescription,
        description: p.description,
        status: p.status,
        specs: p.specs,
        thumbnailUrl: p.thumbnailUrl,
        createdAt,
        categoryId,
        brandId: p.brand ? (brandMap.get(p.brand) ?? null) : null,
        seriesId: p.series ? (seriesMap.get(p.series) ?? null) : null,
        variants: { create: variants },
        images: {
          create: p.images.map((url, i) => ({
            url,
            alt: `${p.name} - ảnh ${i + 1}`,
            sortOrder: i,
          })),
        },
        attributeValues: {
          create: [...new Set(productValues)].map((attributeValueId) => ({
            attributeValueId,
          })),
        },
      },
    });
    variantCount += variants.length;
    if ((idx + 1) % 100 === 0)
      console.log(`    … ${idx + 1}/${catalog.products.length} sản phẩm`);
  }

  // Gắn tiêu chí vào danh mục
  for (const [categoryId, codes] of catAttrs) {
    const sorted = [...codes].sort(
      (a, b) =>
        (a === "storage" || a === "color" ? -1 : 0) -
        (b === "storage" || b === "color" ? -1 : 0),
    );
    await prisma.categoryAttribute.createMany({
      data: sorted.map((code, i) => ({
        categoryId,
        attributeId: attrIds.get(code)!,
        sortOrder: i,
      })),
    });
  }
  log(`${catalog.products.length} sản phẩm, ${variantCount} phiên bản (SKU)`);
}

// ─── 4. Mã giảm giá ──────────────────────────────────────────────────────────
async function seedCoupons() {
  const data = [
    {
      code: "CHAOBANMOI",
      description: "Giảm 10% cho đơn hàng đầu tiên, tối đa 500.000đ",
      type: "PERCENT",
      value: 10,
      minOrderValue: 1_000_000,
      maxDiscount: 500_000,
      usageLimit: 1000,
      perUserLimit: 1,
      audience: "NEW_CUSTOMER",
      startsAt: daysAgo(200),
      endsAt: daysAgo(-200),
    },
    {
      code: "TECH500K",
      description: "Giảm 500.000đ cho đơn từ 10 triệu",
      type: "FIXED",
      value: 500_000,
      minOrderValue: 10_000_000,
      maxDiscount: null,
      usageLimit: 300,
      perUserLimit: 2,
      startsAt: daysAgo(60),
      endsAt: daysAgo(-60),
    },
    {
      code: "FREESHIP",
      description: "Giảm 30.000đ phí vận chuyển cho mọi đơn",
      type: "FIXED",
      value: 30_000,
      minOrderValue: 0,
      maxDiscount: null,
      usageLimit: null,
      perUserLimit: 5,
      startsAt: daysAgo(100),
      endsAt: daysAgo(-100),
    },
    {
      code: "SALE1212",
      description: "Siêu sale 12.12 – giảm 12% tối đa 1.200.000đ",
      type: "PERCENT",
      value: 12,
      minOrderValue: 2_000_000,
      maxDiscount: 1_200_000,
      usageLimit: 1212,
      perUserLimit: 1,
      startsAt: daysAgo(5),
      endsAt: daysAgo(-3),
    },
    {
      code: "BLACKFRIDAY",
      description: "Black Friday – giảm 15% (đã hết hạn)",
      type: "PERCENT",
      value: 15,
      minOrderValue: 3_000_000,
      maxDiscount: 2_000_000,
      usageLimit: 500,
      perUserLimit: 1,
      startsAt: daysAgo(25),
      endsAt: daysAgo(15),
    },
    {
      code: "TET2027",
      description: "Lì xì Tết Đinh Mùi – giảm 300.000đ (sắp diễn ra)",
      type: "FIXED",
      value: 300_000,
      minOrderValue: 5_000_000,
      maxDiscount: null,
      usageLimit: 2000,
      perUserLimit: 1,
      startsAt: daysAgo(-40),
      endsAt: daysAgo(-70),
    },
    {
      code: "NGUNGAPDUNG",
      description: "Mã đã bị tạm khóa",
      type: "PERCENT",
      value: 20,
      minOrderValue: 0,
      maxDiscount: 100_000,
      usageLimit: 10,
      perUserLimit: 1,
      startsAt: daysAgo(30),
      endsAt: daysAgo(-30),
      isActive: false,
    },
  ] as const;
  const coupons = [];
  for (const c of data)
    coupons.push(await prisma.coupon.create({ data: { ...c } }));
  log(`${coupons.length} mã giảm giá`);
  return coupons;
}

// ─── 5. Giỏ hàng, yêu thích, đơn hàng, đánh giá ──────────────────────────────
const FLOWS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PENDING"],
  CONFIRMED: ["PENDING", "CONFIRMED"],
  PACKING: ["PENDING", "CONFIRMED", "PACKING"],
  SHIPPING: ["PENDING", "CONFIRMED", "PACKING", "SHIPPING"],
  DELIVERED: ["PENDING", "CONFIRMED", "PACKING", "SHIPPING", "DELIVERED"],
  CANCELLED: ["PENDING", "CANCELLED"],
  RETURNED: [
    "PENDING",
    "CONFIRMED",
    "PACKING",
    "SHIPPING",
    "DELIVERED",
    "RETURNED",
  ],
};
const STATUS_NOTE: Record<OrderStatus, string> = {
  PENDING: "Khách đặt hàng thành công",
  CONFIRMED: "Nhân viên đã gọi xác nhận đơn hàng",
  PACKING: "Kho đang đóng gói sản phẩm",
  SHIPPING: "Đã bàn giao cho đơn vị vận chuyển GHN",
  DELIVERED: "Giao hàng thành công, khách đã nhận",
  CANCELLED: "Đơn hàng đã bị hủy",
  RETURNED: "Khách trả hàng, đã nhập lại kho",
};
const CANCEL_REASONS = [
  "Tôi muốn đổi sang màu khác",
  "Tìm được chỗ khác giá tốt hơn",
  "Đặt nhầm sản phẩm",
  "Không liên lạc được với khách hàng",
];
const RETURN_REASONS = [
  "Sản phẩm bị lỗi điểm chết màn hình",
  "Sản phẩm không đúng mô tả, khách đổi ý trong 7 ngày",
];
const NOTES = [
  null,
  "Giao giờ hành chính giúp mình",
  "Gọi trước khi giao 30 phút",
  "Xuất hóa đơn công ty",
  null,
  "Gói hàng cẩn thận giúp mình nhé",
];
const REVIEWS: [number, string][] = [
  [
    5,
    "Sản phẩm chính hãng, nguyên seal, giao hàng nhanh hơn mong đợi. Nhân viên tư vấn rất nhiệt tình, sẽ ủng hộ shop dài dài.",
  ],
  [
    5,
    "Dùng được 2 tuần, máy chạy mượt, pin trâu. Đóng gói cẩn thận, có cả hóa đơn VAT. Rất hài lòng!",
  ],
  [
    4,
    "Chất lượng tốt so với giá tiền. Trừ 1 sao vì giao hàng hơi chậm 1 ngày so với dự kiến.",
  ],
  [
    4,
    "Hàng đẹp, đúng mô tả. Hộp hơi móp nhẹ nhưng sản phẩm bên trong không sao.",
  ],
  [
    3,
    "Sản phẩm ổn, nhưng mình kỳ vọng hơn một chút về hiệu năng trong tầm giá này.",
  ],
  [
    5,
    "Mua lần thứ 3 ở Tạp Nham Tech rồi, lần nào cũng ưng. Giá tốt, bảo hành nhanh gọn.",
  ],
  [
    2,
    "Giao sai màu, phải liên hệ đổi lại mất thời gian. Shop có hỗ trợ nhưng hơi chậm.",
  ],
  [
    5,
    "Âm thanh / hình ảnh xuất sắc, thiết kế sang trọng. Đáng đồng tiền bát gạo!",
  ],
  [1, "Spam quảng cáo link ngoài..."],
];

async function seedShopping(
  customers: { id: number; fullName: string; phone: string }[],
  staff: { id: number }[],
  coupons: {
    id: number;
    code: string;
    type: string;
    value: unknown;
    maxDiscount: unknown;
    minOrderValue: unknown;
  }[],
) {
  const variants = await prisma.productVariant.findMany({
    where: { isActive: true, product: { status: "ACTIVE" } },
    select: {
      id: true,
      sku: true,
      name: true,
      price: true,
      salePrice: true,
      stock: true,
      productId: true,
      product: { select: { name: true, thumbnailUrl: true } },
    },
  });
  const inStock = variants.filter((v) => v.stock > 0);
  const productIds = [...new Set(variants.map((v) => v.productId))];

  // Giỏ hàng + yêu thích
  for (const u of customers) {
    const items = [
      ...new Map(
        Array.from({ length: int(1, 4) }, () => pick(inStock)).map((v) => [
          v.id,
          v,
        ]),
      ).values(),
    ];
    await prisma.cart.create({
      data: {
        userId: u.id,
        items: {
          create: items.map((v) => ({
            variantId: v.id,
            quantity: int(1, Math.min(2, v.stock)),
          })),
        },
      },
    });
    const wish = [
      ...new Set(Array.from({ length: int(4, 9) }, () => pick(productIds))),
    ];
    await prisma.wishlist.createMany({
      data: wish.map((productId) => ({ userId: u.id, productId })),
    });
  }
  log("Giỏ hàng và danh sách yêu thích cho khách");

  // Đơn hàng: mỗi trạng thái ít nhất vài đơn
  const statuses: OrderStatus[] = [
    ...Array<OrderStatus>(18).fill("DELIVERED"),
    ...Array<OrderStatus>(4).fill("PENDING"),
    ...Array<OrderStatus>(3).fill("CONFIRMED"),
    ...Array<OrderStatus>(3).fill("PACKING"),
    ...Array<OrderStatus>(4).fill("SHIPPING"),
    ...Array<OrderStatus>(5).fill("CANCELLED"),
    ...Array<OrderStatus>(3).fill("RETURNED"),
  ];
  const methods: PaymentMethod[] = ["COD", "VNPAY", "MOMO", "BANK_TRANSFER"];
  const usableCoupons = coupons.filter((c) =>
    ["CHAOBANMOI", "TECH500K", "FREESHIP", "SALE1212"].includes(c.code),
  );
  const firstUse = new Set<string>();
  let reviewCount = 0;
  let seq = 1;

  // Sắp theo thời gian: đơn cũ giao xong, đơn mới còn đang xử lý
  const ageOf = (st: OrderStatus) =>
    st === "PENDING"
      ? int(0, 1)
      : st === "CONFIRMED"
        ? int(1, 2)
        : st === "PACKING"
          ? int(2, 3)
          : st === "SHIPPING"
            ? int(3, 5)
            : int(8, 300);
  const plan = statuses
    .map((st) => ({ st, age: ageOf(st), user: pick(customers) }))
    .sort((a, b) => b.age - a.age);

  for (const { st, age, user } of plan) {
    const createdAt = daysAgo(age, int(1, 20));
    const address =
      (await prisma.address.findFirst({
        where: { userId: user.id, isDefault: rand() < 0.75 },
      })) ??
      (await prisma.address.findFirstOrThrow({ where: { userId: user.id } }));
    const picked = [
      ...new Map(
        Array.from({ length: int(1, 3) }, () => pick(inStock)).map((v) => [
          v.id,
          v,
        ]),
      ).values(),
    ];
    const lines = picked.map((v) => ({
      v,
      qty: Number(v.price) > 10_000_000 ? 1 : int(1, 3),
      unit: Number(v.salePrice ?? v.price),
    }));
    const subtotal = lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
    const shippingFee = subtotal >= 500_000 ? 0 : 30_000;

    // Áp mã giảm giá cho ~40% đơn nếu đủ điều kiện
    let coupon: (typeof usableCoupons)[number] | null = null;
    let discount = 0;
    if (rand() < 0.4) {
      const c = pick(usableCoupons);
      const key = `${c.code}-${user.id}`;
      if (
        subtotal >= Number(c.minOrderValue) &&
        !(c.code === "CHAOBANMOI" && firstUse.has(key))
      ) {
        coupon = c;
        firstUse.add(key);
        discount =
          c.type === "PERCENT"
            ? Math.min(
                Math.round((subtotal * Number(c.value)) / 100 / 1000) * 1000,
                Number(c.maxDiscount ?? Infinity),
              )
            : Math.min(Number(c.value), subtotal);
      }
    }
    const total = subtotal - discount + shippingFee;
    const method = pick(methods);
    const code = `TNT${createdAt.toISOString().slice(2, 10).replace(/-/g, "")}${String(seq++).padStart(4, "0")}`;

    const flow = FLOWS[st];
    let at = createdAt.getTime();
    const history = flow.map((to, i) => ({
      fromStatus: i === 0 ? null : flow[i - 1]!,
      toStatus: to,
      note:
        to === "CANCELLED"
          ? `${STATUS_NOTE[to]}: ${pick(CANCEL_REASONS)}`
          : to === "RETURNED"
            ? `${STATUS_NOTE[to]}: ${pick(RETURN_REASONS)}`
            : STATUS_NOTE[to],
      createdAt: new Date((at += i === 0 ? 0 : int(4, 30) * 3_600_000)),
      changedById:
        i === 0
          ? user.id
          : to === "CANCELLED" && rand() < 0.5
            ? user.id
            : pick(staff).id,
    }));
    const lastAt = history.at(-1)!.createdAt;

    // Trạng thái thanh toán theo trạng thái đơn
    let payStatus: PaymentStatus;
    if (st === "RETURNED") payStatus = "REFUNDED";
    else if (st === "CANCELLED")
      payStatus =
        method === "COD"
          ? "FAILED"
          : pick<PaymentStatus>(["REFUNDED", "FAILED"]);
    else if (method === "COD")
      payStatus = st === "DELIVERED" ? "PAID" : "PENDING";
    else payStatus = st === "PENDING" && rand() < 0.5 ? "PENDING" : "PAID";
    const online = method === "VNPAY" || method === "MOMO";
    const payments: {
      method: PaymentMethod;
      status: PaymentStatus;
      amount: number;
      transactionId: string | null;
      paidAt: Date | null;
      createdAt: Date;
      rawResponse?: object;
    }[] = [];
    if (online && rand() < 0.25) {
      payments.push({
        method,
        status: "FAILED",
        amount: total,
        transactionId: `${method}-${code}-F`,
        paidAt: null,
        createdAt,
        rawResponse: {
          responseCode: "24",
          message: "Khách hàng hủy giao dịch",
        },
      });
    }
    payments.push({
      method,
      status: payStatus,
      amount: total,
      transactionId:
        online || method === "BANK_TRANSFER" ? `${method}-${code}` : null,
      paidAt:
        payStatus === "PAID" || payStatus === "REFUNDED"
          ? method === "COD"
            ? lastAt
            : createdAt
          : null,
      createdAt,
      ...(online
        ? {
            rawResponse: {
              responseCode: payStatus === "FAILED" ? "51" : "00",
              bankCode: pick(["NCB", "VCB", "TCB", "MB"]),
              amount: total,
            },
          }
        : {}),
    });

    const order = await prisma.order.create({
      data: {
        code,
        status: st,
        subtotal,
        discountAmount: discount,
        shippingFee,
        total,
        note: pick(NOTES),
        cancelReason:
          st === "CANCELLED"
            ? history.at(-1)!.note!.split(": ")[1]
            : st === "RETURNED"
              ? history.at(-1)!.note!.split(": ")[1]
              : null,
        couponCode: coupon?.code ?? null,
        couponId: coupon?.id ?? null,
        recipientName: address.recipientName,
        phone: address.phone,
        province: address.province,
        district: address.district,
        ward: address.ward,
        street: address.street,
        createdAt,
        updatedAt: lastAt,
        userId: user.id,
        items: {
          create: lines.map((l) => ({
            productName: l.v.product.name,
            variantName: l.v.name,
            sku: l.v.sku,
            imageUrl: l.v.product.thumbnailUrl,
            unitPrice: l.unit,
            quantity: l.qty,
            variantId: l.v.id,
          })),
        },
        payments: { create: payments },
      },
      include: { items: true },
    });

    await prisma.orderStatusHistory.createMany({
      data: history.map((h) => ({ ...h, orderId: order.id })),
    });

    if (coupon) {
      await prisma.couponUsage.create({
        data: {
          couponId: coupon.id,
          userId: user.id,
          orderId: order.id,
          createdAt,
        },
      });
      if (st !== "CANCELLED")
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
    }

    // Đánh giá: ~80% sản phẩm trong đơn đã giao
    if (st === "DELIVERED") {
      for (const item of order.items) {
        if (rand() > 0.8) continue;
        const [rating, content] = pick(REVIEWS);
        const v = lines.find((l) => l.v.id === item.variantId)!.v;
        await prisma.review.create({
          data: {
            rating,
            content,
            isHidden: rating === 1,
            userId: user.id,
            productId: v.productId,
            orderItemId: item.id,
            createdAt: new Date(lastAt.getTime() + int(1, 72) * 3_600_000),
          },
        });
        reviewCount++;
      }
    }
  }
  log(`${statuses.length} đơn hàng (đủ 7 trạng thái), ${reviewCount} đánh giá`);
}

// ─── main ────────────────────────────────────────────────────────────────────
async function seedFlashSale() {
  const variants = await prisma.productVariant.findMany({
    where: {
      isActive: true,
      stock: { gte: 10 },
      price: { gte: 2_000_000 },
      product: { status: "ACTIVE" },
    },
    orderBy: { id: "desc" },
    distinct: ["productId"],
    take: 10,
    select: { id: true, price: true, salePrice: true },
  });
  await prisma.flashSale.create({
    data: {
      name: "Flash Sale giờ vàng",
      startsAt: daysAgo(1),
      endsAt: daysAgo(-7),
      items: {
        create: variants.map((v) => ({
          variantId: v.id,
          salePrice:
            Math.round((Number(v.salePrice ?? v.price) * 0.85) / 10_000) *
            10_000,
          quantity: 10,
        })),
      },
    },
  });
}

async function seedCouponWallets(
  customers: { id: number }[],
  coupons: { id: number; code: string }[],
) {
  const saved = coupons.filter((c) =>
    ["CHAOBANMOI", "TECH500K", "FREESHIP", "TET2027", "BLACKFRIDAY"].includes(
      c.code,
    ),
  );
  const used = await prisma.couponUsage.findMany({
    select: { userId: true, couponId: true },
  });
  const owned = customers.flatMap((u) =>
    saved.map((c) => ({ userId: u.id, couponId: c.id })),
  );
  const { count } = await prisma.userCoupon.createMany({
    data: [...owned, ...used],
    skipDuplicates: true,
  });
  log(`${count} mã trong kho coupon của khách`);
}

/** Mốc đầu của lịch sử kho, tồn kho từng chi nhánh và điểm đánh giá lưu sẵn */
async function seedStockAndRatings() {
  const [variants, stores] = await Promise.all([
    prisma.productVariant.findMany({ select: { id: true, stock: true } }),
    prisma.store.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
      select: { id: true },
    }),
  ]);
  await prisma.stockMovement.createMany({
    data: variants.map(({ id, stock }) => ({
      variantId: id,
      change: stock,
      stockAfter: stock,
      reason: "INITIAL" as const,
    })),
  });
  if (stores.length > 0) {
    const storeRows = variants.flatMap(({ id: variantId, stock }, idx) =>
      stores.map(({ id: storeId }, sIdx) => {
        // Cố tình tạo vài biến thể hết hàng ở chi nhánh 1 để test tra cứu chéo chi nhánh
        const branchStock =
          stores.length >= 2 && idx % 5 === 0
            ? sIdx === 0
              ? 0
              : stock
            : sIdx === 0
              ? stock - (stores.length - 1) * Math.floor(stock / stores.length)
              : Math.floor(stock / stores.length);
        return { storeId, variantId, stock: branchStock };
      }),
    );
    await prisma.storeInventory.createMany({
      data: storeRows,
      skipDuplicates: true,
    });
  }
  const products = await prisma.product.findMany({ select: { id: true } });
  await recalcProductRatings(
    prisma,
    products.map((p) => p.id),
  );
  log(
    `${variants.length} dòng lịch sử kho ban đầu, đã chia tồn kho cho ${stores.length} chi nhánh & tính điểm đánh giá`,
  );
}

async function main() {
  console.time("Seed xong sau");
  console.log("🌱 Seed dữ liệu Tạp Nham Tech");
  await reset();
  await loadLocations();
  const { customers, staff } = await seedUsers();
  await linkAddressCodes();
  const base = await seedCatalogBase();
  await seedProducts(base);
  const coupons = await seedCoupons();
  await seedShopping(customers, staff, coupons);
  await seedCouponWallets(customers, coupons);
  await seedFlashSale();
  await seedStockAndRatings();
  console.timeEnd("Seed xong sau");
}

main()
  .catch((err) => {
    console.error("❌ Seed lỗi:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
