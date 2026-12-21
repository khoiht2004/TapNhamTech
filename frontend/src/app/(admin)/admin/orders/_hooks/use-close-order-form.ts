import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { closeOrderSchema, type CloseOrderForm } from "@/validations/admin.schema";

export function useCloseOrderForm(onConfirm: (reason: string) => void) {
  const { register, handleSubmit, formState } = useForm<CloseOrderForm>({
    resolver: zodResolver(closeOrderSchema),
    defaultValues: { reason: "" },
  });
  return {
    register,
    error: formState.errors.reason?.message,
    onSubmit: handleSubmit(({ reason }) => onConfirm(reason)),
  };
}
