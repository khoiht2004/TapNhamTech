import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";
import { env } from "@src/config/env.js";
import type {
  IMailer,
  SendMailOptions,
} from "@src/interfaces/mailer.interface.js";
import { transporter } from "@src/lib/mailer.js";
import { nowVN } from "@src/utils/date.js";

const TEMPLATE_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../templates/mail",
);

class MailService implements IMailer {
  private readonly from = `${env.MAIL_FROM_NAME} <${env.MAIL_FROM_ADDRESS}>`;

  async send({ template, templateData = {}, to, subject }: SendMailOptions) {
    const templatePath = path.join(
      TEMPLATE_DIR,
      `${template.replace(/\.ejs$/, "")}.ejs`,
    );
    const html = await ejs.renderFile(templatePath, templateData);
    return transporter.sendMail({ from: this.from, to, subject, html });
  }

  sendVerificationEmail({ email, code }: { email: string; code: string }) {
    return this.send({
      template: "auth/verificationEmail",
      templateData: { code },
      to: email,
      subject: "Mã xác thực tài khoản Tạp Nham Tech",
    });
  }

  sendPasswordChangeEmail({ email }: { email: string }) {
    return this.send({
      template: "auth/changePasswordEmail",
      templateData: { changedAt: nowVN() },
      to: email,
      subject: "Mật khẩu Tạp Nham Tech của bạn đã được thay đổi",
    });
  }
}

export const mailService = new MailService();
