import { HttpStatus, type HttpStatusCode } from "@src/constants/http-status.js";

/**
 * Lỗi nghiệp vụ có chủ đích. Throw ở bất cứ đâu (service, middleware),
 * error-handler sẽ bắt và trả về đúng status + message.
 */
export class AppError extends Error {
  constructor(
    public readonly status: HttpStatusCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }

  static badRequest(message: string) {
    return new AppError(HttpStatus.BAD_REQUEST, message);
  }
  static unauthorized(message: string) {
    return new AppError(HttpStatus.UNAUTHORIZED, message);
  }
  static forbidden(message: string) {
    return new AppError(HttpStatus.FORBIDDEN, message);
  }
  static notFound(message: string) {
    return new AppError(HttpStatus.NOT_FOUND, message);
  }
  static conflict(message: string) {
    return new AppError(HttpStatus.CONFLICT, message);
  }
}
