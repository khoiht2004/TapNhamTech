import type { JobHandler } from "@src/interfaces/job-handler.interface.js";
import { mailService } from "@src/services/mail.service.js";

export const sendPasswordChangeEmail: JobHandler<
  "sendPasswordChangeEmail"
> = async (payload) => {
  await mailService.sendPasswordChangeEmail(payload);
};
