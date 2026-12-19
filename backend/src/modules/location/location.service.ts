import { prisma } from "@src/lib/prisma.js";

class LocationService {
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
