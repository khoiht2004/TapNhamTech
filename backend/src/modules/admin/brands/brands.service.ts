import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { destroyImages } from "@src/lib/cloudinary.js";
import { prisma } from "@src/lib/prisma.js";
import { uniqueSlug } from "@src/utils/slug.js";
import type { SaveBrandDto } from "./brands.schema.js";

class AdminBrandsService {
  /** Gồm cả thương hiệu đang ẩn */
  async list() {
    const brands = await prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: {
        publicId: true,
        name: true,
        slug: true,
        logoUrl: true,
        isActive: true,
        _count: { select: { products: true } },
      },
    });
    return brands.map(({ publicId, _count, ...b }) => ({ id: publicId, ...b, productCount: _count.products }));
  }

  async create({ name, logoUrl }: SaveBrandDto) {
    await this.assertNameFree(name);
    await prisma.brand.create({
      data: {
        name,
        logoUrl,
        slug: await uniqueSlug(name, 120, async (slug) => (await prisma.brand.count({ where: { slug } })) > 0),
      },
    });
    return this.list();
  }

  /** Giữ nguyên slug khi đổi tên để link lọc theo thương hiệu cũ vẫn chạy */
  async update(publicId: string, { name, logoUrl }: SaveBrandDto) {
    const brand = await this.find(publicId);
    await this.assertNameFree(name, brand.id);
    await prisma.brand.update({ where: { id: brand.id }, data: { name, logoUrl } });
    if (brand.logoUrl !== logoUrl) destroyImages([brand.logoUrl]);
    return this.list();
  }

  async setActive(publicId: string, isActive: boolean) {
    const { id } = await this.find(publicId);
    await prisma.brand.update({ where: { id }, data: { isActive } });
    return this.list();
  }

  private async find(publicId: string) {
    const brand = await prisma.brand.findUnique({ where: { publicId }, select: { id: true, logoUrl: true } });
    if (!brand) throw AppError.notFound(Messages.BRAND_NOT_FOUND);
    return brand;
  }

  /** Cột name là unique: báo lỗi rõ ràng thay vì để Prisma ném P2002 */
  private async assertNameFree(name: string, exceptId?: number) {
    const owner = await prisma.brand.findUnique({ where: { name }, select: { id: true } });
    if (owner && owner.id !== exceptId) throw AppError.conflict(Messages.BRAND_NAME_EXISTS);
  }
}

export const adminBrandsService = new AdminBrandsService();
