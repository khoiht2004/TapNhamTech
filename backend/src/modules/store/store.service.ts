import type { Prisma } from "@generated/prisma/client.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { locationService } from "@src/modules/location/location.service.js";
import type { SaveStoreDto, UpdateStoreInfoDto } from "./store.schema.js";

const SETTING_ID = 1;

const infoSelect = {
  name: true,
  shortName: true,
  tagline: true,
  email: true,
  salesHotline: true,
  supportHotline: true,
  complaintHotline: true,
  openingHours: true,
} satisfies Prisma.StoreSettingSelect;

const storeSelect = {
  publicId: true,
  name: true,
  street: true,
  ward: true,
  province: true,
  wardCode: true,
  provinceCode: true,
  isActive: true,
} satisfies Prisma.StoreSelect;

const toStore = ({ publicId, ...rest }: Prisma.StoreGetPayload<{ select: typeof storeSelect }>) => ({
  id: publicId,
  ...rest,
});

class StoreService {
  getInfo() {
    return prisma.storeSetting.findUniqueOrThrow({ where: { id: SETTING_ID }, select: infoSelect });
  }

  updateInfo(dto: UpdateStoreInfoDto) {
    return prisma.storeSetting.update({ where: { id: SETTING_ID }, data: dto, select: infoSelect });
  }

  /** Cửa hàng đang mở: hiện ở footer và bước chọn nơi nhận hàng */
  async listActive() {
    const stores = await prisma.store.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
      select: { publicId: true, name: true, street: true, ward: true, province: true },
    });
    return stores.map(({ publicId, ...rest }) => ({ id: publicId, ...rest }));
  }

  async listAll() {
    return (await prisma.store.findMany({ orderBy: { id: "asc" }, select: storeSelect })).map(toStore);
  }

  async create(dto: SaveStoreDto) {
    const location = await locationService.resolve(dto);
    return toStore(await prisma.store.create({ data: { ...dto, ...location }, select: storeSelect }));
  }

  async update(publicId: string, dto: SaveStoreDto) {
    await this.assertExists(publicId);
    const location = await locationService.resolve(dto);
    return toStore(await prisma.store.update({ where: { publicId }, data: { ...dto, ...location }, select: storeSelect }));
  }

  async setActive(publicId: string, isActive: boolean) {
    await this.assertExists(publicId);
    return toStore(await prisma.store.update({ where: { publicId }, data: { isActive }, select: storeSelect }));
  }

  private async assertExists(publicId: string) {
    if ((await prisma.store.count({ where: { publicId } })) === 0) throw AppError.notFound(Messages.STORE_NOT_FOUND);
  }
}

export const storeService = new StoreService();
