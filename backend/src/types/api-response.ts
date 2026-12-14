export type ApiSuccess<T> = {
  status: "Success";
  data: T;
};

export type ApiError = {
  status: "Error";
  message: string;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
