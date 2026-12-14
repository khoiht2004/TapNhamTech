export interface SendMailOptions {
  to: string;
  subject: string;
  /** Đường dẫn template trong src/templates/mail, không cần đuôi .ejs */
  template: string;
  templateData?: Record<string, unknown>;
}

export interface IMailer {
  send(options: SendMailOptions): Promise<unknown>;
}
