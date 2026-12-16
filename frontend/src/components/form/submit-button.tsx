import { Loader2Icon } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SubmitButtonProps = ComponentProps<typeof Button> & { isLoading?: boolean };

export function SubmitButton({ isLoading, disabled, className, children, ...props }: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={disabled || isLoading}
      className={cn("h-11 w-full typo-label-lg", className)}
      {...props}
    >
      {isLoading && <Loader2Icon className="animate-spin" />}
      {children}
    </Button>
  );
}
