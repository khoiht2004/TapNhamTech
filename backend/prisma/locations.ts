import { readFileSync } from "node:fs";
import { prisma } from "@src/lib/prisma.js";

type LocationsFile = {
  version: string;
  provinces: { code: string; name: string; wards: [code: string, name: string][] }[];
};

/**
 * Đồng bộ bảng provinces/wards theo prisma/seed-data/locations.json.
 * Chạy lại nhiều lần được: thêm mới, cập nhật tên, bỏ đơn vị không còn tồn tại.
 */
export async function loadLocations() {
  const file = JSON.parse(
    readFileSync(new URL("./seed-data/locations.json", import.meta.url), "utf8"),
  ) as LocationsFile;
  const provinces = file.provinces.map(({ code, name }) => ({ code, name }));
  const wards = file.provinces.flatMap((p) =>
    p.wards.map(([code, name]) => ({ code, name, provinceCode: p.code })),
  );

  await prisma.$transaction(
    async (tx) => {
      for (const p of provinces) {
        await tx.province.upsert({ where: { code: p.code }, create: p, update: { name: p.name } });
      }

      const current = new Map((await tx.ward.findMany()).map((w) => [w.code, w]));
      await tx.ward.createMany({ data: wards.filter((w) => !current.has(w.code)) });
      for (const w of wards) {
        const old = current.get(w.code);
        if (old && (old.name !== w.name || old.provinceCode !== w.provinceCode)) {
          await tx.ward.update({ where: { code: w.code }, data: w });
        }
      }

      const wardCodes = new Set(wards.map((w) => w.code));
      const removed = [...current.keys()].filter((code) => !wardCodes.has(code));
      if (removed.length) await tx.ward.deleteMany({ where: { code: { in: removed } } });
      await tx.province.deleteMany({ where: { code: { notIn: provinces.map((p) => p.code) } } });
    },
    { timeout: 60_000 },
  );
  return { version: file.version, provinces: provinces.length, wards: wards.length };
}

/** Gắn mã tỉnh/phường cho địa chỉ chỉ có tên (dữ liệu tạo trước khi có danh mục) */
export async function linkAddressCodes() {
  const addresses = await prisma.address.findMany({
    where: { wardCode: null },
    select: { id: true, province: true, ward: true },
  });
  let linked = 0;
  for (const a of addresses) {
    const ward = await prisma.ward.findFirst({ where: { name: a.ward, province: { name: a.province } } });
    if (!ward) continue;
    await prisma.address.update({
      where: { id: a.id },
      data: { wardCode: ward.code, provinceCode: ward.provinceCode },
    });
    linked++;
  }
  return { linked, skipped: addresses.length - linked };
}
