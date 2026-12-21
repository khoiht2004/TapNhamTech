import type { Metadata } from "next";
import { DashboardView } from "./_components/dashboard-view";

export const metadata: Metadata = { title: "Tổng quan" };
export const instant = false;

export default function AdminPage() {
  return <DashboardView />;
}
