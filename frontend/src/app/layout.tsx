import type { Metadata } from "next";
import { Be_Vietnam_Pro, Plus_Jakarta_Sans, Source_Code_Pro } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { StoreInfoProvider } from "@/components/providers/store-info-provider";
import { APP_DESCRIPTION, APP_NAME } from "@/constants";
import { getStoreInfo } from "@/lib/store-info";
import "./globals.css";

// Tiêu đề: Plus Jakarta Sans · Nội dung: Be Vietnam Pro · Mã SKU/đơn hàng: Source Code Pro
const headline = Plus_Jakarta_Sans({ variable: "--font-headline", subsets: ["latin", "vietnamese"] });
const body = Be_Vietnam_Pro({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});
const code = Source_Code_Pro({ variable: "--font-code", subsets: ["latin", "vietnamese"] });

export async function generateMetadata(): Promise<Metadata> {
  const name = (await getStoreInfo())?.name ?? APP_NAME;
  return {
    title: { default: `${name} – Thiết bị công nghệ chính hãng`, template: `%s | ${name}` },
    description: `${name} – ${APP_DESCRIPTION}`,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const storeInfo = await getStoreInfo();

  return (
    <html lang="vi" className={`${headline.variable} ${body.variable} ${code.variable}`}>
      <body className="flex min-h-svh flex-col">
        <StoreInfoProvider value={storeInfo}>
          <AppProviders>{children}</AppProviders>
        </StoreInfoProvider>
      </body>
    </html>
  );
}
