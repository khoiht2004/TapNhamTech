import { apiSlice } from "@/store/api-slice";
import type { LoginResponse, RegisterResponse, TokenPair, User } from "@/types";
import type { ProfileForm } from "@/validations/account.schema";
import type { ChangePasswordForm, LoginForm, RegisterForm } from "@/validations/auth.schema";
import { unwrapData } from "./base-query";

type RegisterBody = Pick<RegisterForm, "name" | "phone" | "email" | "password">;
type UpdateProfileBody = Omit<ProfileForm, "birthday"> & { birthday: string | null };
type LoginBody = Pick<LoginForm, "email" | "password">;

export const authService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<RegisterResponse, RegisterBody>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      transformResponse: unwrapData<RegisterResponse>,
    }),
    login: builder.mutation<LoginResponse, LoginBody>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: unwrapData<LoginResponse>,
      // Không invalidate "User" ở đây: lúc này token mới chưa được lưu (xem use-login-form)
    }),
    verifyEmail: builder.mutation<string, { email: string; code: string }>({
      query: (body) => ({ url: "/auth/verify-email", method: "POST", body }),
      transformResponse: unwrapData<string>,
    }),
    resendVerification: builder.mutation<string, { email: string }>({
      query: (body) => ({ url: "/auth/resend-verification", method: "POST", body }),
      transformResponse: unwrapData<string>,
    }),
    refreshToken: builder.mutation<TokenPair, { refreshToken: string }>({
      query: (body) => ({ url: "/auth/refresh-token", method: "POST", body }),
      transformResponse: unwrapData<TokenPair>,
    }),
    /** Server đăng xuất mọi thiết bị và trả cặp token mới cho thiết bị này */
    changePassword: builder.mutation<TokenPair, ChangePasswordForm>({
      query: (body) => ({ url: "/auth/change-password", method: "POST", body }),
      transformResponse: unwrapData<TokenPair>,
    }),
    updateProfile: builder.mutation<User, UpdateProfileBody>({
      query: (body) => ({ url: "/users/me", method: "PATCH", body }),
      transformResponse: unwrapData<User>,
      invalidatesTags: ["User"],
    }),
    /** Trả user mới, auth.slice cập nhật luôn nên header và trang hồ sơ đổi ảnh ngay */
    updateAvatar: builder.mutation<User, File>({
      query: (file) => {
        const body = new FormData();
        body.append("image", file);
        return { url: "/users/me/avatar", method: "POST", body, headers: { "Content-Type": "multipart/form-data" } };
      },
      transformResponse: unwrapData<User>,
    }),
    removeAvatar: builder.mutation<User, void>({
      query: () => ({ url: "/users/me/avatar", method: "DELETE" }),
      transformResponse: unwrapData<User>,
    }),
    logout: builder.mutation<null, { refreshToken: string }>({
      query: (body) => ({ url: "/auth/logout", method: "POST", body }),
    }),
    getMe: builder.query<User, void>({
      query: () => "/auth/me",
      transformResponse: unwrapData<User>,
      providesTags: ["User"],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useRefreshTokenMutation,
  useChangePasswordMutation,
  useUpdateProfileMutation,
  useUpdateAvatarMutation,
  useRemoveAvatarMutation,
  useLogoutMutation,
  useGetMeQuery,
} = authService;
