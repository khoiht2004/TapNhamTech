export const Messages = {
  // Common
  INTERNAL_ERROR: "Lỗi hệ thống",
  NOT_FOUND: "Không tìm thấy tài nguyên",
  INVALID_JSON: "Dữ liệu gửi lên không đúng định dạng JSON",
  TOO_MANY_REQUESTS: "Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau",

  // Auth
  UNAUTHORIZED: "Bạn không có quyền truy cập",
  FORBIDDEN: "Bạn không có quyền truy cập",
  TOKEN_EXPIRED: "Token đã hết hạn",
  TOKEN_REVOKED: "Phiên đăng nhập đã bị thu hồi, token không hợp lệ",
  USER_NOT_FOUND: "Không tìm thấy người dùng",
  ACCOUNT_NOT_FOUND: "Không tìm thấy tài khoản",
  EMAIL_EXISTS: "Email đã tồn tại",
  INVALID_CREDENTIALS: "Email hoặc mật khẩu không đúng",
  NOT_VERIFIED: "Tài khoản chưa được xác thực",
  ALREADY_VERIFIED: "Email đã được xác thực",
  OTP_INVALID: "Mã xác thực không đúng",
  OTP_EXPIRED: "Mã xác thực đã hết hạn",
  REFRESH_TOKEN_INVALID: "Refresh token không hợp lệ hoặc đã hết hạn",
  WRONG_PASSWORD: "Mật khẩu hiện tại không đúng",
  SAME_PASSWORD: "Mật khẩu mới phải khác mật khẩu cũ",

  // Catalog
  PRODUCT_NOT_FOUND: "Không tìm thấy sản phẩm",
  CATEGORY_NOT_FOUND: "Không tìm thấy danh mục",

  // Success
  REGISTER_SUCCESS: "Đăng ký thành công, vui lòng xác thực email",
  VERIFY_SUCCESS: "Xác thực email thành công",
  RESEND_OTP_SUCCESS: "Đã gửi lại mã xác thực",
  CHANGE_PASSWORD_SUCCESS: "Đổi mật khẩu thành công",

  // Upload
  FILE_TOO_LARGE: "Kích thước file vượt quá 3MB",
  FILE_TYPE_INVALID: "Loại file không hợp lệ, chỉ chấp nhận jpeg, png, webp",
} as const;
