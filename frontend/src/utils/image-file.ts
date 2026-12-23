/** Khớp giới hạn của backend (middlewares/request/upload.ts) */
export const IMAGE_TYPES = "image/jpeg,image/png,image/webp";
export const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
export const IMAGE_RULE_TEXT = "JPG, PNG, WebP, tối đa 3MB";

export const isValidImage = (file: File) => IMAGE_TYPES.split(",").includes(file.type) && file.size <= MAX_IMAGE_SIZE;
