import { randomBytes, randomInt } from "node:crypto";

export function generateKey(size = 40, encoding: BufferEncoding = "hex") {
  return randomBytes(size).toString(encoding);
}

/** OTP 6 số, dùng CSPRNG thay cho Math.random */
export function generateOtp() {
  return String(randomInt(100000, 1000000));
}
