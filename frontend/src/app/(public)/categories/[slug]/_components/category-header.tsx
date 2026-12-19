import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { routes } from "@/config/routes";
import { getCategoryIcon } from "@/config/category-icons";
import type { CategoryDetail } from "@/types";

function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
      <Icon className="size-6" aria-hidden />
    </span>
  );
}

export function CategoryHeader({ category }: { category: CategoryDetail }) {
  const breadcrumb = category.path.map((c) => ({ label: c.name, href: routes.category(c.slug) }));
  return (
    <div className="flex flex-col gap-5">
      <PageBreadcrumb items={breadcrumb} />

      <header className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <IconBadge icon={getCategoryIcon(category.path[0]?.slug ?? category.slug)} />
          <div className="flex flex-col gap-1">
            <h1 className="typo-headline-lg text-balance text-on-surface">{category.name}</h1>
          </div>
        </div>

        {category.children.length > 0 && (
          <nav aria-label="Danh mục con">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {category.children.map((child) => (
                <li key={child.slug}>
                  <Link
                    href={routes.category(child.slug)}
                    className="group flex h-full min-h-14 items-center gap-3 rounded-lg border border-outline-variant bg-surface-low px-3 py-2 transition hover:-translate-y-0.5 hover:border-primary hover:bg-surface-lowest"
                  >
                    {child.imageUrl && (
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-sm bg-surface-lowest">
                        <Image src={child.imageUrl} alt="" fill sizes="40px" className="object-contain p-1" />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate typo-title-sm text-on-surface group-hover:text-primary">{child.name}</span>
                      <span className="text-xs text-on-surface-variant tabular-nums">{child.productCount} sản phẩm</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
    </div>
  );
}
