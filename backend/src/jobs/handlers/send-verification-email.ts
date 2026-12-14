import type { JobHandler } from "@src/interfaces/job-handler.interface.js";
import { mailService } from "@src/services/mail.service.js";

export const sendVerificationEmail: JobHandler<
  "sendVerificationEmail"
> = async (payload) => {
  await mailService.sendVerificationEmail(payload);
};
