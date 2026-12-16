"use client";

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthInitializer } from "./auth-initializer";
import { StoreProvider } from "./store-provider";

/** Gom mọi provider phía client */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <TooltipProvider>
        <AuthInitializer />
        {children}
        <Toaster richColors position="top-right" theme="light" />
      </TooltipProvider>
    </StoreProvider>
  );
}
