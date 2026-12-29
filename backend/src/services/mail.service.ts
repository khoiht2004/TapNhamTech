import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";
import { env } from "@src/config/env.js";
import type {
  IMailer,
  SendMailOptions,
} from "@src/interfaces/mailer.interface.js";
import { transporter } from "@src/lib/mailer.js";
import { storeService } from "@src/modules/store/store.service.js";
import { nowVN } from "@src/utils/date.js";

const TEMPLATE_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../templates/mail",
);

class MailService implements IMailer {
  async send({ template, templateData = {}, to, subject }: SendMailOptions) {
    const templatePath = path.join(
      TEMPLATE_DIR,
      `${template.replace(/\.ejs$/, "")}.ejs`,
    );
    const store = await storeService.getInfo();
    const html = await ejs.renderFile(templatePath, { ...templateData, store });
    return transporter.sendMail({
      from: { name: store.name, address: env.MAIL_FROM_ADDRESS },
      to,
      subject: `[${store.name}] ${subject}`,
      html,
    });
  }

  sendVerificationEmail({ email, code }: { email: string; code: string }) {
    return this.send({
      template: "auth/verificationEmail",
      templateData: { code },
      to: email,
      subject: "Mã xác thực tài khoản",
    });
  }

  sendPasswordChangeEmail({ email }: { email: string }) {
    return this.send({
      template: "auth/changePasswordEmail",
      templateData: { changedAt: nowVN() },
      to: email,
      subject: "Mật khẩu của bạn đã được thay đổi",
    });
  }

  sendOrderStatusEmail(data: {
    email: string;
    name: string | null;
    code: string;
    status: "SHIPPING" | "DELIVERED";
    deliveryMethod: "HOME" | "STORE";
    total: string;
    items: { name: string; quantity: number }[];
  }) {
    const subject =
      data.status === "SHIPPING"
        ? `Đơn hàng #${data.code} đang được giao`
        : data.deliveryMethod === "STORE"
          ? `Đơn hàng #${data.code} đã được nhận tại cửa hàng`
          : `Đơn hàng #${data.code} đã giao thành công`;
    return this.send({
      template: "order/orderStatusEmail",
      templateData: { ...data, ordersUrl: `${env.CLIENT_URL}/profile/orders` },
      to: data.email,
      subject,
    });
  }

  sendJobFailedEmail(data: {
    email: string;
    publicId: string;
    type: string;
    attempts: number;
    error: string;
  }) {
    return this.send({
      template: "system/jobFailedEmail",
      templateData: {
        ...data,
        queuesUrl: `${env.CLIENT_URL}/admin/queues?status=failed`,
        failedAt: nowVN(),
      },
      to: data.email,
      subject: `Job ${data.type} lỗi sau ${data.attempts} lần thử`,
    });
  }
}

export const mailService = new MailService();
