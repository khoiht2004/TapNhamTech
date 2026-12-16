import type { ReactNode } from "react";
import { PrivateLayout } from "@/components/layouts/private-layout";

export default function Layout({ children }: { children: ReactNode }) {
  return <PrivateLayout>{children}</PrivateLayout>;
}
