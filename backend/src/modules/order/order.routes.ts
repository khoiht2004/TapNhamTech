import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./order.controller.js";
import { cancelOrderSchema, sandboxTransferSchema, createOrderSchema, previewOrderSchema } from "./order.schema.js";

const router = Router();

router.get("/stores", controller.getStores);
router.get("/payment-methods", controller.getPaymentMethods);
// Công khai: thẻ <img> không gửi được token (xem paymentService.qrImage)
router.get("/:id/payment/qr", controller.transferQr);

router.use(authRequired);
router.get("/coupons", controller.getCoupons);
router.post("/preview", validate(previewOrderSchema), controller.preview);
router.post("/", validate(createOrderSchema), controller.create);
router.get("/", controller.list);
router.get("/:id", controller.detail);
router.get("/:id/payment", controller.transferInfo);
router.post("/:id/payment/sandbox/transfer", validate(sandboxTransferSchema), controller.sandboxTransfer);
router.post("/:id/payment/sandbox/expire", controller.sandboxExpire);
router.post("/:id/cancel", validate(cancelOrderSchema), controller.cancel);
router.post("/:id/reorder", controller.reorder);

export default router;
