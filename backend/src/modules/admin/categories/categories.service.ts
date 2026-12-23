import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { destroyImages } from "@src/lib/cloudinary.js";
import { prisma } from "@src/lib/prisma.js";
import { uniqueSlug } from "@src/utils/slug.js";
import type { SaveCategoryDto } from "./categories.schema.js";

class AdminCategoriesService {
  /** Danh sách phẳng, gồm cả danh mục đang ẩn. Frontend tự ghép cây theo parentId */
  async list() {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: {
        publicId: true,
        name: true,
        slug: true,
        imageUrl: true,
        isActive: true,
        parent: { select: { publicId: true } },
        _count: { select: { products: true } },
      },
    });
    return categories.map(({ publicId, parent, _count, ...c }) => ({
      id: publicId,
      ...c,
      parentId: parent?.publicId ?? null,
      productCount: _count.products,
    }));
  }

  async create({ name, parentId, imageUrl }: SaveCategoryDto) {
    const parent = await this.resolveParent(parentId);
    const last = await prisma.category.aggregate({ where: { parentId: parent }, _max: { sortOrder: true } });
    await prisma.category.create({
      data: {
        name,
        imageUrl,
        parentId: parent,
        slug: await uniqueSlug(name, 120, async (slug) => (await prisma.category.count({ where: { slug } })) > 0),
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    return this.list();
  }

  /** Giữ nguyên slug khi đổi tên: link cũ và kết quả tìm kiếm vẫn vào được */
  async update(publicId: string, { name, parentId, imageUrl }: SaveCategoryDto) {
    const category = await this.find(publicId);
    const parent = await this.resolveParent(parentId);
    if (parent !== null && (parent === category.id || category._count.children > 0)) {
      throw AppError.badRequest(Messages.CATEGORY_PARENT_INVALID);
    }
    await prisma.category.update({ where: { id: category.id }, data: { name, parentId: parent, imageUrl } });
    if (category.imageUrl !== imageUrl) destroyImages([category.imageUrl]);
    return this.list();
  }

  async setActive(publicId: string, isActive: boolean) {
    const { id } = await this.find(publicId);
    await prisma.category.update({ where: { id }, data: { isActive } });
    return this.list();
  }

  private async find(publicId: string) {
    const category = await prisma.category.findUnique({
      where: { publicId },
      select: { id: true, imageUrl: true, _count: { select: { children: true } } },
    });
    if (!category) throw AppError.notFound(Messages.CATEGORY_NOT_FOUND);
    return category;
  }

  private async resolveParent(publicId: string | null) {
    if (publicId === null) return null;
    const parent = await prisma.category.findUnique({ where: { publicId }, select: { id: true, parentId: true } });
    if (!parent || parent.parentId !== null) throw AppError.badRequest(Messages.CATEGORY_PARENT_INVALID);
    return parent.id;
  }
}

export const adminCategoriesService = new AdminCategoriesService();
