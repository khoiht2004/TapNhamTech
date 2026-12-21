import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";

class LocationService {
  /** Mã phường + tỉnh → tên để lưu kèm. Phường không thuộc tỉnh thì báo lỗi */
  async resolve({ provinceCode, wardCode }: { provinceCode: string; wardCode: string }) {
    const ward = await prisma.ward.findFirst({
      where: { code: wardCode, provinceCode },
      select: { name: true, province: { select: { name: true } } },
    });
    if (!ward) throw AppError.badRequest(Messages.LOCATION_INVALID);
    return { ward: ward.name, province: ward.province.name };
  }

  getProvinces() {
    return prisma.province.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } });
  }

  getWards(provinceCode: string) {
    return prisma.ward.findMany({
      where: { provinceCode },
      orderBy: { name: "asc" },
      select: { code: true, name: true },
    });
  }
}

export const locationService = new LocationService();
