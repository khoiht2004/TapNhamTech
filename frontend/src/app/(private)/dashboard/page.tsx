import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { UserInfo } from "./_components/user-info";

export const metadata: Metadata = { title: "Tài khoản của tôi" };

export default function DashboardPage() {
  return (
    <section className="flex flex-col gap-4">
      <PageBreadcrumb items={[{ label: "Tài khoản của tôi" }]} />
      <h1 className="typo-headline-md">Tài khoản của tôi</h1>
      <UserInfo />
    </section>
  );
}
