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
  PHONE_EXISTS: "Số điện thoại đã được sử dụng",
  DUPLICATED: "Thông tin này đã được sử dụng",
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

  // Địa chỉ, giỏ hàng, đơn hàng
  ADDRESS_NOT_FOUND: "Không tìm thấy địa chỉ",
  ADDRESS_LIMIT: "Sổ địa chỉ đã đầy, vui lòng xóa bớt địa chỉ cũ",
  LOCATION_INVALID: "Phường/xã không thuộc tỉnh/thành phố đã chọn",
  PRODUCT_UNAVAILABLE: "Sản phẩm không còn được bán",
  OUT_OF_STOCK: "Sản phẩm đã hết hàng",
  CART_ITEM_NOT_FOUND: "Sản phẩm không còn trong giỏ hàng",
  CART_EMPTY: "Chưa có sản phẩm nào để đặt hàng",
  ORDER_NOT_FOUND: "Không tìm thấy đơn hàng",
  ORDER_TOTAL_CHANGED: "Giá hoặc khuyến mãi vừa thay đổi, vui lòng kiểm tra lại đơn hàng",
  ORDER_CANNOT_CANCEL: "Đơn hàng đã được xử lý, không thể hủy",
  STORE_INVALID: "Vui lòng chọn cửa hàng để nhận hàng",
  DELIVERY_ADDRESS_REQUIRED: "Vui lòng chọn địa chỉ nhận hàng",
  COUPON_INVALID: "Mã giảm giá không tồn tại",
  COUPON_NOT_STARTED: "Mã giảm giá chưa bắt đầu",
  COUPON_EXPIRED: "Mã giảm giá đã hết hạn",
  COUPON_USED_UP: "Mã giảm giá đã hết lượt sử dụng",
  COUPON_USER_LIMIT: "Bạn đã dùng hết lượt của mã này",

  // Success
  REGISTER_SUCCESS: "Đăng ký thành công, vui lòng xác thực email",
  VERIFY_SUCCESS: "Xác thực email thành công",
  RESEND_OTP_SUCCESS: "Đã gửi lại mã xác thực",
  CHANGE_PASSWORD_SUCCESS: "Đổi mật khẩu thành công",

  // Upload
  FILE_TOO_LARGE: "Kích thước file vượt quá 3MB",
  FILE_TYPE_INVALID: "Loại file không hợp lệ, chỉ chấp nhận jpeg, png, webp",
} as const;
