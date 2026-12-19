import type { ReactNode } from "react";
import { CheckoutLayout } from "@/components/layouts/checkout-layout";

export default function Layout({ children }: { children: ReactNode }) {
  return <CheckoutLayout>{children}</CheckoutLayout>;
}
