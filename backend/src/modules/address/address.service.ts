import type { Prisma } from "@generated/prisma/client.js";
import { MAX_ADDRESSES_PER_USER, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import type { SaveAddressDto } from "./address.types.js";

const addressSelect = {
  publicId: true,
  label: true,
  recipientName: true,
  phone: true,
  province: true,
  ward: true,
  street: true,
  provinceCode: true,
  wardCode: true,
  isDefault: true,
} satisfies Prisma.AddressSelect;

const toDto = ({ publicId, ...rest }: Prisma.AddressGetPayload<{ select: typeof addressSelect }>) => ({
  id: publicId,
  ...rest,
});

class AddressService {
  async list(userId: number) {
    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { id: "desc" }],
      select: addressSelect,
    });
    return addresses.map(toDto);
  }

  async create(userId: number, dto: SaveAddressDto) {
    const location = await this.resolveLocation(dto);
    const count = await prisma.address.count({ where: { userId } });
    if (count >= MAX_ADDRESSES_PER_USER) throw AppError.badRequest(Messages.ADDRESS_LIMIT);

    // Địa chỉ đầu tiên luôn là mặc định để trang thanh toán có sẵn mà điền
    const isDefault = dto.isDefault || count === 0;
    const created = await prisma.$transaction(async (tx) => {
      if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      return tx.address.create({
        data: { ...dto, ...location, isDefault, userId },
        select: addressSelect,
      });
    });
    return toDto(created);
  }

  async update(userId: number, publicId: string, dto: SaveAddressDto) {
    const current = await this.findOwned(userId, publicId);
    const location = await this.resolveLocation(dto);
    // Không cho bỏ mặc định ở đây (sẽ không còn địa chỉ mặc định nào), chỉ chuyển sang địa chỉ khác
    const isDefault = dto.isDefault || current.isDefault;

    const updated = await prisma.$transaction(async (tx) => {
      if (isDefault && !current.isDefault) {
        await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      }
      return tx.address.update({
        where: { id: current.id },
        data: { ...dto, ...location, district: null, isDefault },
        select: addressSelect,
      });
    });
    return toDto(updated);
  }

  async setDefault(userId: number, publicId: string) {
    const { id } = await this.findOwned(userId, publicId);
    const [, updated] = await prisma.$transaction([
      prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
      prisma.address.update({ where: { id }, data: { isDefault: true }, select: addressSelect }),
    ]);
    return toDto(updated);
  }

  async remove(userId: number, publicId: string) {
    const { id, isDefault } = await this.findOwned(userId, publicId);
    await prisma.$transaction(async (tx) => {
      await tx.address.delete({ where: { id } });
      if (!isDefault) return;
      const next = await tx.address.findFirst({ where: { userId }, orderBy: { id: "desc" }, select: { id: true } });
      if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
    });
  }

  private async findOwned(userId: number, publicId: string) {
    const address = await prisma.address.findFirst({
      where: { publicId, userId },
      select: { id: true, isDefault: true },
    });
    if (!address) throw AppError.notFound(Messages.ADDRESS_NOT_FOUND);
    return address;
  }

  /** Tên tỉnh/phường lấy từ danh mục, không tin tên client gửi */
  private async resolveLocation({ provinceCode, wardCode }: SaveAddressDto) {
    const ward = await prisma.ward.findFirst({
      where: { code: wardCode, provinceCode },
      select: { name: true, province: { select: { name: true } } },
    });
    if (!ward) throw AppError.badRequest(Messages.LOCATION_INVALID);
    return { ward: ward.name, province: ward.province.name };
  }
}

export const addressService = new AddressService();
