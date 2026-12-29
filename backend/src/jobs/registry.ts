import type { JobRegistry } from "@src/interfaces/job-handler.interface.js";
import type { JobType } from "@src/types/job.js";
import { sendOrderStatusEmail } from "./handlers/send-order-status-email.js";
import { sendPasswordChangeEmail } from "./handlers/send-password-change-email.js";
import { sendVerificationEmail } from "./handlers/send-verification-email.js";

/** Thiếu handler cho 1 JobType → TS báo lỗi ngay */
export const jobRegistry: JobRegistry = {
  sendVerificationEmail,
  sendPasswordChangeEmail,
  sendOrderStatusEmail,
};

export function isJobType(type: string): type is JobType {
  return Object.hasOwn(jobRegistry, type);
}
