import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useUpdateProfileMutation } from "@/services/auth.service";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import type { User } from "@/types";
import { profileSchema, type ProfileForm } from "@/validations/account.schema";

export function usePersonalInfoForm(user: User) {
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name ?? "",
      phone: user.phone ?? "",
      birthday: user.birthday ?? "",
      gender: user.gender,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateProfile({ ...values, birthday: values.birthday || null }).unwrap();
      form.reset(values, KEEP_FIELDS);
      toast.success("Đã lưu thông tin");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được thông tin"));
    }
  });

  return { form, onSubmit, isLoading };
}
