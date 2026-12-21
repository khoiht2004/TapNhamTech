import { apiSlice } from "@/store/api-slice";
import type {
  AdminUserList,
  AdminUserListParams,
  CreateUserBody,
  Role,
  SaveBranchBody,
  StoreBranch,
  StoreSetting,
  UpdateUserBody,
} from "@/types";
import { unwrapData } from "./base-query";

/** Người dùng và thông tin cửa hàng, chỉ ADMIN gọi được */
export const adminSystemService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query<AdminUserList, AdminUserListParams>({
      query: (params) => ({ url: "/admin/users", params }),
      transformResponse: unwrapData<AdminUserList>,
      providesTags: ["AdminUser"],
    }),
    getRoleCounts: builder.query<Record<Role, number>, void>({
      query: () => "/admin/users/role-counts",
      transformResponse: unwrapData<Record<Role, number>>,
      providesTags: ["AdminUser"],
    }),
    createUser: builder.mutation<null, CreateUserBody>({
      query: (body) => ({ url: "/admin/users", method: "POST", body }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminUser"],
    }),
    updateUser: builder.mutation<null, { id: string; body: UpdateUserBody }>({
      query: ({ id, body }) => ({ url: `/admin/users/${id}`, method: "PUT", body }),
      transformResponse: unwrapData<null>,
      // "User": admin có thể vừa sửa chính mình
      invalidatesTags: ["AdminUser", "User"],
    }),
    setUserActive: builder.mutation<null, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({ url: `/admin/users/${id}/active`, method: "PATCH", body: { isActive } }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminUser"],
    }),

    updateStoreInfo: builder.mutation<StoreSetting, StoreSetting>({
      query: (body) => ({ url: "/admin/store/info", method: "PUT", body }),
      transformResponse: unwrapData<StoreSetting>,
      invalidatesTags: ["Store"],
    }),
    getBranches: builder.query<StoreBranch[], void>({
      query: () => "/admin/store/branches",
      transformResponse: unwrapData<StoreBranch[]>,
      providesTags: ["Store"],
    }),
    saveBranch: builder.mutation<StoreBranch, { id: string | null; body: SaveBranchBody }>({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/store/branches/${id}`, method: "PUT", body }
          : { url: "/admin/store/branches", method: "POST", body },
      transformResponse: unwrapData<StoreBranch>,
      invalidatesTags: ["Store"],
    }),
    setBranchActive: builder.mutation<StoreBranch, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/store/branches/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<StoreBranch>,
      invalidatesTags: ["Store"],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useGetRoleCountsQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetUserActiveMutation,
  useUpdateStoreInfoMutation,
  useGetBranchesQuery,
  useSaveBranchMutation,
  useSetBranchActiveMutation,
} = adminSystemService;
