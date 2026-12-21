import type { Metadata } from "next";
import { RolesView } from "./_components/roles-view";

export const metadata: Metadata = { title: "Vai trò & Phân quyền" };
export const instant = false;

export default function AdminRolesPage() {
  return <RolesView />;
}
