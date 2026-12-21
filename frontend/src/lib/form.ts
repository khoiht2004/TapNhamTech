/**
 * Luôn truyền vào form.reset(values, KEEP_FIELDS).
 * React Compiler ghi nhớ kết quả register() nên không đăng ký lại ô nhập sau reset:
 * thiếu tùy chọn này thì từ lần gửi thứ hai form không nhận được chữ người dùng gõ.
 */
export const KEEP_FIELDS = { keepFieldsRef: true };
