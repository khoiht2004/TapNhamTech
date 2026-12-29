import { timingSafeEqual } from "node:crypto";
import { Router, type Request, type Response } from "express";
import { env } from "@src/config/env.js";
import { sepayWebhookSchema } from "@src/modules/payment/payment.schema.js";
import { paymentService } from "@src/modules/payment/payment.service.js";

const router = Router();

/** So khớp header "Authorization: Apikey <key>" bằng so sánh thời gian cố định */
function isSepayAuthorized(header: string | undefined) {
  const key = env.SEPAY_API_KEY;
  if (!key || !header) return false;
  const expected = Buffer.from(`Apikey ${key}`);
  const received = Buffer.from(header.trim());
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/**
 * SePay coi là thành công khi nhận HTTP 200 + body {"success": true}.
 * Sai key → 401. Body sai định dạng → vẫn 200 để SePay không gửi lại mãi (đã log để xem).
 */
router.post("/sepay", async (req: Request, res: Response) => {
  if (!isSepayAuthorized(req.headers.authorization)) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }
  const parsed = sepayWebhookSchema.safeParse(req.body);
  if (!parsed.success) {
    console.warn("[sepay] payload không hợp lệ", req.body);
    res.status(200).json({ success: true });
    return;
  }
  const result = await paymentService.handleSepayWebhook(parsed.data, req.body);
  console.log("[sepay]", parsed.data.id, result);
  res.status(200).json({ success: true });
});

export default router;
