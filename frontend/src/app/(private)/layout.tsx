import type { ReactNode } from "react";
import { PrivateGuard } from "@/components/guards/private-guard";

export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <PrivateGuard>
      <div className="flex min-h-screen flex-col">{children}</div>
    </PrivateGuard>
  );
}
