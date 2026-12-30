import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCreateUserMutation, useUpdateUserMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminUser } from "@/types";
import { createUserSchema, updateUserSchema, type UserForm } from "@/validations/admin.schema";

/** user = null → thêm mới */
export function useUserForm(user: AdminUser | null, onSaved: () => void) {
  const [create, { isLoading: isCreating }] = useCreateUserMutation();
  const [update, { isLoading: isUpdating }] = useUpdateUserMutation();

  const form = useForm<UserForm>({
    resolver: zodResolver(user ? updateUserSchema : createUserSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      roleIds: user?.roles.map((r) => r.id) ?? [],
      storeIds: user?.stores.map((s) => s.id) ?? [],
      password: "",
    },
  });

  const onSubmit = form.handleSubmit(async ({ email, password, ...values }) => {
    // Khách hàng (không vai trò) không thuộc chi nhánh nào
    const body = { ...values, storeIds: values.roleIds.length ? values.storeIds : [] };
    try {
      if (user) await update({ id: user.id, body }).unwrap();
      else await create({ ...body, email, password }).unwrap();
      toast.success(user ? "Đã cập nhật tài khoản" : `Đã tạo tài khoản ${email}`);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được tài khoản"));
    }
  });

  return { form, onSubmit, isSaving: isCreating || isUpdating };
}
