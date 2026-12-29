import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { storeService } from "@src/modules/store/store.service.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { couponService } from "./coupon.service.js";
import { listOrdersQuerySchema, type CreateOrderDto, type PreviewOrderDto } from "./order.schema.js";
import { orderService } from "./order.service.js";
import { bankAccountService } from "@src/modules/payment/bank-account.service.js";
import { BANK_TRANSFER_HOLD_MINUTES } from "@src/constants/index.js";
import { paymentService } from "@src/modules/payment/payment.service.js";
import { paymentSandboxService } from "@src/modules/payment/payment-sandbox.service.js";
import { env } from "@src/config/env.js";

type IdParams = { id: string };
const userIdOf = (req: unknown) => getAuth(req as Request).user.id;

export async function getStores(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await storeService.listActive());
}

export async function getCoupons(req: Request, res: Response) {
  res.success(HttpStatus.OK, await couponService.listAvailable(userIdOf(req)));
}

export async function preview(req: Request<{}, {}, PreviewOrderDto>, res: Response) {
  res.success(HttpStatus.OK, await orderService.preview(userIdOf(req), req.body));
}

export async function create(req: Request<{}, {}, CreateOrderDto>, res: Response) {
  res.success(HttpStatus.CREATED, await orderService.create(userIdOf(req), req.body));
}

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await orderService.list(userIdOf(req), parseQuery(listOrdersQuerySchema, req.query)));
}

export async function detail(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await orderService.detail(userIdOf(req), req.params.id));
}

export async function cancel(req: Request<IdParams, {}, { reason: string }>, res: Response) {
  res.success(HttpStatus.OK, await orderService.cancel(userIdOf(req), req.params.id, req.body.reason));
}

export async function reorder(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await orderService.reorder(userIdOf(req), req.params.id));
}

export async function transferInfo(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await paymentService.transferInfo(userIdOf(req), req.params.id));
}

/** Phương thức đang mở: chuyển khoản chỉ bật khi admin đã cấu hình tài khoản nhận */
export async function getPaymentMethods(_req: Request, res: Response) {
  const account = await bankAccountService.getActive();
  res.success(HttpStatus.OK, { cod: true, bankTransfer: Boolean(account), holdMinutes: BANK_TRANSFER_HOLD_MINUTES, sandbox: env.PAYMENT_SANDBOX });
}

/** Sandbox: giả lập SePay báo tiền về (đủ / thiếu 50%) */
export async function sandboxTransfer(req: Request<IdParams, unknown, { mode: "full" | "half" }>, res: Response) {
  res.success(HttpStatus.OK, await paymentSandboxService.simulateTransfer(userIdOf(req), req.params.id, req.body.mode));
}

/** Sandbox: cho đơn hết hạn thanh toán ngay (chạy đúng job hủy của cron) */
export async function sandboxExpire(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await paymentSandboxService.expireNow(userIdOf(req), req.params.id));
}

/** Ảnh QR chuyển khoản (PNG) */
export async function transferQr(req: Request<IdParams>, res: Response) {
  const { body, contentType } = await paymentService.qrImage(req.params.id);
  // Nội dung QR cố định theo đơn: cho trình duyệt giữ 10 phút
  res.set({ "Content-Type": contentType, "Cache-Control": "private, max-age=600" }).send(body);
}
