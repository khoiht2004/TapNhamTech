import type { ReactNode } from "react";
import { GuestGuard } from "@/components/guards/guest-guard";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <GuestGuard>
      <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        {children}
      </main>
    </GuestGuard>
  );
}
