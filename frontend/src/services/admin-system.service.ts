import { apiSlice } from "@/store/api-slice";
import type {
  AdminUserList,
  AdminUserListParams,
  CreateUserBody,
  PermissionGroup,
  SaveRoleBody,
  StaffRole,
  AccountType,
  SaveBranchBody,
  StoreBranch,
  StoreSetting,
  UpdateUserBody,
} from "@/types";
import { unwrapData } from "./base-query";

/** Người dùng, vai trò, thông tin cửa hàng (theo quyền user.*, role.manage, store.manage) */
export const adminSystemService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query<AdminUserList, AdminUserListParams>({
      query: (params) => ({ url: "/admin/users", params }),
      transformResponse: unwrapData<AdminUserList>,
      providesTags: ["AdminUser"],
    }),
    getRoleCounts: builder.query<Record<AccountType, number>, void>({
      query: () => "/admin/users/role-counts",
      transformResponse: unwrapData<Record<AccountType, number>>,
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
      query: ({ id, isActive }) => ({
        url: `/admin/users/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminUser"],
    }),

    getPermissionGroups: builder.query<PermissionGroup[], void>({
      query: () => "/admin/roles/permissions",
      transformResponse: unwrapData<PermissionGroup[]>,
    }),
    getStaffRoles: builder.query<StaffRole[], void>({
      query: () => "/admin/roles",
      transformResponse: unwrapData<StaffRole[]>,
      providesTags: ["AdminRole"],
    }),
    /** Tạo mới trả { id } để chọn ngay vai trò vừa tạo */
    saveStaffRole: builder.mutation<
      { id: string } | null,
      { id: string | null; body: SaveRoleBody }
    >({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/roles/${id}`, method: "PUT", body }
          : { url: "/admin/roles", method: "POST", body },
      transformResponse: unwrapData<{ id: string } | null>,
      // "User": người đang đăng nhập có thể thuộc vai trò vừa sửa
      invalidatesTags: ["AdminRole", "AdminUser", "User"],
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
  useGetPermissionGroupsQuery,
  useGetStaffRolesQuery,
  useSaveStaffRoleMutation,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetUserActiveMutation,
  useUpdateStoreInfoMutation,
  useGetBranchesQuery,
  useSaveBranchMutation,
  useSetBranchActiveMutation,
} = adminSystemService;
