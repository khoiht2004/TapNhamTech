import type { Metadata } from "next";
import { AuditLogsView } from "./_components/audit-logs-view";

export const metadata: Metadata = { title: "Nhật ký thao tác" };
export const instant = false;

export default function AdminAuditLogsPage() {
  return <AuditLogsView />;
}
