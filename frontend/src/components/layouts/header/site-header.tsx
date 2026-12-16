import { BrandLogo } from "@/components/common/brand-logo";
import { AccountMenu } from "./account-menu";
import { CartButton } from "./cart-button";
import { HeaderSearch } from "./header-search";
import { PromoBar } from "./promo-bar";

export function SiteHeader() {
  return (
    <>
      <PromoBar />
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-lowest">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5">
          <BrandLogo />
          <div className="order-last w-full md:order-0 md:max-w-md md:flex-1">
            <HeaderSearch />
          </div>
          <nav className="flex items-center gap-2" aria-label="Tiện ích cửa hàng">
            <CartButton />
            <AccountMenu />
          </nav>
        </div>
      </header>
    </>
  );
}
