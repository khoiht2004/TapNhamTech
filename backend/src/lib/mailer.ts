import nodemailer from "nodemailer";
import { env } from "@src/config/env.js";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: env.MAIL_FROM_ADDRESS,
    pass: env.GOOGLE_APP_PASSWORD,
  },
});
