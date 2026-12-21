import type { Metadata } from "next";
import { UsersView } from "./_components/users-view";

export const metadata: Metadata = { title: "Quản lý người dùng" };
export const instant = false;

export default function AdminUsersPage() {
  return <UsersView />;
}
