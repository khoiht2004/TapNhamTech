import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { APP_NAME } from "@/constants";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold">{APP_NAME}</h1>
      <div className="flex gap-3">
        <Button variant="outline" asChild>
          <Link href={routes.login}>Đăng nhập</Link>
        </Button>
        <Button asChild>
          <Link href={routes.dashboard}>Vào dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
