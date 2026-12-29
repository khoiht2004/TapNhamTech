import type { JobHandler } from "@src/interfaces/job-handler.interface.js";
import { prisma } from "@src/lib/prisma.js";
import { mailService } from "@src/services/mail.service.js";

/** Đọc đơn lúc chạy job (không nhét email/tên vào payload) */
export const sendOrderStatusEmail: JobHandler<"sendOrderStatusEmail"> = async ({
  orderId,
  status,
}) => {
  const order = await prisma.order.findUnique({
    where: { publicId: orderId },
    select: {
      code: true,
      total: true,
      deliveryMethod: true,
      recipientName: true,
      items: {
        select: { productName: true, variantName: true, quantity: true },
      },
      user: { select: { email: true } },
    },
  });
  if (!order) throw new Error(`Không tìm thấy đơn ${orderId}`);

  await mailService.sendOrderStatusEmail({
    email: order.user.email,
    name: order.recipientName,
    code: order.code,
    status,
    deliveryMethod: order.deliveryMethod,
    total: `${Number(order.total).toLocaleString("vi-VN")}đ`,
    items: order.items.map((i) => ({
      name: `${i.productName} (${i.variantName})`,
      quantity: i.quantity,
    })),
  });
};
