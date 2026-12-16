import type { ComponentProps } from "react";
import { CategorySidebar } from "./category-sidebar";
import { HeroBanner } from "./hero-banner";
import { PromoBanners } from "./promo-banners";

type HeroSectionProps = ComponentProps<typeof CategorySidebar>;

export function HeroSection({ categories, isLoading }: HeroSectionProps) {
  return (
    <section className="grid items-stretch gap-6 lg:grid-cols-12">
      <div className="hidden lg:col-span-3 lg:flex [&>aside]:flex-1">
        <CategorySidebar categories={categories} isLoading={isLoading} />
      </div>
      <div className="grid gap-4 lg:col-span-9 lg:grid-cols-12">
        <div className="lg:col-span-8 [&>div]:h-full">
          <HeroBanner />
        </div>
        <div className="lg:col-span-4 lg:flex lg:flex-col [&>div]:flex-1">
          <PromoBanners />
        </div>
      </div>
    </section>
  );
}
