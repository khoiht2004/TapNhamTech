import type { Metadata } from "next";
import { UserInfo } from "./_components/user-info";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <UserInfo />
    </main>
  );
}
