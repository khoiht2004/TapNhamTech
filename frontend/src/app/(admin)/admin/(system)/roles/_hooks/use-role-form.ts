import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSaveStaffRoleMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { Permission, PermissionGroup, StaffRole } from "@/types";
import { roleSchema, type RoleForm } from "@/validations/admin.schema";

/**
 * Form của 1 vai trò. Component dùng hook này được gắn key theo vai trò:
 * đổi vai trò là form mới, không phải reset form cũ.
 * role = null → tạo mới; onCreated nhận id để chọn vai trò vừa tạo
 */
export function useRoleForm(
  role: StaffRole | null,
  groups: PermissionGroup[],
  onCreated: (id: string) => void,
) {
  const [save, { isLoading: isSaving }] = useSaveStaffRoleMutation();
  // Vai trò hệ thống không lưu quyền trong DB nhưng thực tế có đủ: hiện tick hết
  const allKeys = groups.flatMap((g) => g.items.map((i) => i.key));

  const form = useForm<RoleForm>({
    resolver: zodResolver(roleSchema),
    defaultValues: role
      ? {
          name: role.name,
          description: role.description ?? "",
          permissions: role.isSystem ? allKeys : role.permissions,
        }
      : { name: "", description: "", permissions: [] },
  });

  const onSubmit = form.handleSubmit(async ({ name, description, permissions }) => {
    try {
      const saved = await save({
        id: role?.id ?? null,
        body: { name, description: description || null, permissions: permissions as Permission[] },
      }).unwrap();
      toast.success(role ? `Đã lưu vai trò "${name}"` : `Đã tạo vai trò "${name}"`);
      if (role) form.reset({ name, description, permissions });
      else if (saved) onCreated(saved.id);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được vai trò"));
    }
  });

  return { form, onSubmit, isSaving };
}
