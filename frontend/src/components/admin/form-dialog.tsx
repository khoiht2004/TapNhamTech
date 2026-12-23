"use client";

import type { ReactNode, SubmitEventHandler } from "react";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useReturnFocus } from "@/hooks/use-return-focus";

type FormDialogProps = {
  title: string;
  description?: string;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

/** Form trong cửa sổ nổi. Chỉ render khi cần mở: mỗi lần mở là 1 form mới */
export function FormDialog({
  title,
  description,
  submitLabel,
  isSaving,
  onSubmit,
  onClose,
  children,
  className,
}: FormDialogProps) {
  const returnFocus = useReturnFocus();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        {...returnFocus}
        showCloseButton={false}
        className={cn(
          "max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-2xl sm:p-6",
          className,
        )}
      >
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="typo-title-lg">{title}</DialogTitle>
            <DialogDescription className={cn(!description && "sr-only")}>
              {description ?? title}
            </DialogDescription>
          </DialogHeader>
          {children}
          <div className="flex gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 px-5 sm:flex-none"
              onClick={onClose}
            >
              Hủy
            </Button>
            <SubmitButton isLoading={isSaving} className="w-auto flex-1 px-5 sm:flex-none">
              {submitLabel}
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
