import { Loader2Icon } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = ComponentProps<typeof Button> & { isLoading?: boolean };

export function SubmitButton({ isLoading, disabled, children, ...props }: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={disabled || isLoading} {...props}>
      {isLoading && <Loader2Icon className="animate-spin" />}
      {children}
    </Button>
  );
}
