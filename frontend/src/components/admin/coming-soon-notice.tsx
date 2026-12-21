import { HourglassIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Nhãn "Sắp có" dùng ở sidebar và cạnh nút chưa làm */
export function ComingSoonTag() {
  return (
    <span className="rounded-full bg-secondary-container px-2 py-0.5 typo-label-md text-on-secondary-container">
      Sắp có
    </span>
  );
}

/** Dải thông báo đầu trang mới có giao diện */
export function ComingSoonNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-lg border border-outline-variant bg-secondary-container p-4 text-on-secondary-container"
    >
      <HourglassIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="flex flex-col gap-0.5">
        <p className="typo-title-sm">{title}</p>
        <p className="text-sm">{children}</p>
      </div>
    </div>
  );
}
