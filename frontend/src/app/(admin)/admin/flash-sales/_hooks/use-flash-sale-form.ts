import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format } from "date-fns";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSaveFlashSaleMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { FlashSale } from "@/types";
import { flashSaleSchema, type FlashSaleForm } from "@/validations/admin.schema";

const toDate = (date: Date | string) => format(date, "yyyy-MM-dd");
const toTime = (date: string) => format(date, "HH:mm");
const toIso = (date: string, time: string) => new Date(`${date}T${time}:00`).toISOString();

function toFormValues(sale: FlashSale | null): FlashSaleForm {
  if (!sale) {
    const today = new Date();
    return {
      name: "",
      description: "",
      startDate: toDate(today),
      startTime: "00:00",
      endDate: toDate(addDays(today, 3)),
      endTime: "23:59",
    };
  }
  return {
    name: sale.name,
    description: sale.description ?? "",
    startDate: toDate(sale.startsAt),
    startTime: toTime(sale.startsAt),
    endDate: toDate(sale.endsAt),
    endTime: toTime(sale.endsAt),
  };
}

/** sale = null → tạo đợt mới */
export function useFlashSaleForm(sale: FlashSale | null, onSaved: (id: string) => void) {
  const [save, { isLoading }] = useSaveFlashSaleMutation();
  const form = useForm<FlashSaleForm>({
    resolver: zodResolver(flashSaleSchema),
    defaultValues: toFormValues(sale),
  });

  const onSubmit = form.handleSubmit(
    async ({ name, description, startDate, startTime, endDate, endTime }) => {
      try {
        const saved = await save({
          id: sale?.id ?? null,
          body: {
            name,
            description,
            startsAt: toIso(startDate, startTime),
            endsAt: toIso(endDate, endTime),
          },
        }).unwrap();
        toast.success(sale ? "Đã cập nhật đợt sale" : "Đã tạo đợt sale, giờ hãy thêm sản phẩm");
        onSaved(saved.id);
      } catch (error) {
        toast.error(getErrorMessage(error, "Không lưu được đợt sale"));
      }
    },
  );

  return { form, onSubmit, isSaving: isLoading };
}
