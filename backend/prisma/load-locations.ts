/**
 * Nạp/cập nhật danh mục tỉnh, phường/xã. Không đụng tới dữ liệu khác.
 *   npm run db:locations
 */
import "dotenv/config";
import { prisma } from "@src/lib/prisma.js";
import { linkAddressCodes, loadLocations } from "./locations.js";

async function main() {
  const { version, provinces, wards } = await loadLocations();
  const { linked, skipped } = await linkAddressCodes();
  console.log(`✔ ${provinces} tỉnh/thành, ${wards} phường/xã (${version})`);
  console.log(`✔ Gắn mã cho ${linked} địa chỉ cũ, ${skipped} địa chỉ không khớp`);
}

main()
  .catch((err) => {
    console.error("❌ Nạp địa giới lỗi:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
