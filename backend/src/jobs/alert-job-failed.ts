import { prisma } from "@src/lib/prisma.js";
import { ACCOUNT_WHERE } from "@src/modules/user/account-type.js";
import { notificationService } from "@src/modules/notification/notification.service.js";
import { mailService } from "@src/services/mail.service.js";

type FailedJob = { publicId: string; type: string; attempts: number; error: string };

/**
 * Job lỗi hẳn: báo chuông cho ADMIN + gửi mail thẳng cho mọi ADMIN đang hoạt động.
 * Gửi thẳng (không qua queue) để mail báo lỗi không tự sinh thêm job lỗi.
 */
export async function alertJobFailed(job: FailedJob) {
  await notificationService.jobFailed(prisma, job);

  const admins = await prisma.user.findMany({
    where: { ...ACCOUNT_WHERE.ADMIN, isActive: true },
    select: { email: true },
  });
  for (const { email } of admins) {
    try {
      await mailService.sendJobFailedEmail({ email, ...job });
    } catch (error) {
      console.error(`[worker] Không gửi được mail báo lỗi job tới ${email}`, error);
    }
  }
}
