import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import { getCategoryIcon } from "@/config/category-icons";
import { routes } from "@/config/routes";
import type { HomeData } from "@/types";

type CategoryShowcaseProps = { sections: HomeData["sections"] };

/** Mỗi danh mục cha 1 hàng: 10 sản phẩm giảm giá sâu nhất */
export function CategoryShowcase({ sections }: CategoryShowcaseProps) {
  return sections.map(({ category, products }) => (
    <section key={category.slug} className="flex flex-col gap-4">
      <SectionHeading
        title={category.name}
        icon={getCategoryIcon(category.slug)}
        href={routes.category(category.slug)}
      />
      <ProductGrid products={products} columns={5} />
    </section>
  ));
}
