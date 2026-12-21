"use client";

import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { useGetCategoriesQuery } from "@/services/catalog.service";
import { FooterSection, footerLinkClass } from "./footer-section";

export function FooterCategories() {
  const { data: categories, isLoading } = useGetCategoriesQuery();
  if (!isLoading && !categories?.length) return null;

  return (
    <FooterSection title="Danh mục sản phẩm">
      {categories ? (
        <ul className="grid gap-x-4 max-sm:grid-cols-2">
          {categories.map(({ id, name, slug }) => (
            <li key={id}>
              <Link href={routes.category(slug)} className={footerLinkClass}>
                {name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Skeleton className="h-48 w-full" />
      )}
    </FooterSection>
  );
}

