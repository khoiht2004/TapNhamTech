import type { ReactNode } from "react";
import { RoleGuard } from "@/components/guards/role-guard";

export const instant = false;

/** Nhóm trang hệ thống: chỉ ADMIN */
export default function SystemLayout({ children }: { children: ReactNode }) {
  return <RoleGuard roles={["ADMIN"]}>{children}</RoleGuard>;
}
