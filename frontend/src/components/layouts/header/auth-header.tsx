"use client";

import { BrandLogo } from "@/components/common/brand-logo";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { useAuthPageLabel } from "@/hooks/use-auth-page-label";

/** Header tối giản cho trang đăng nhập / đăng ký */
export function AuthHeader() {
  const label = useAuthPageLabel();

  return (
    <header className="border-b border-outline-variant bg-surface-lowest">
      <div className="container-page flex items-center justify-between gap-6 py-3.5">
        <BrandLogo />
        <PageBreadcrumb items={[{ label }]} className="hidden sm:inline-flex" />
      </div>
    </header>
  );
}
