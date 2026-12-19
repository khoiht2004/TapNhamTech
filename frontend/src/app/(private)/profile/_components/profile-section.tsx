import type { ReactNode } from "react";

type ProfileSectionProps = { title: string; description: string; children: ReactNode };

/** Tiêu đề bên trái, form bên phải */
export function ProfileSection({ title, description, children }: ProfileSectionProps) {
  return (
    <section className="grid gap-5 border-t border-outline-variant p-5 sm:p-8 xl:grid-cols-[242px_minmax(0,1fr)] xl:gap-8">
      <div className="flex flex-col gap-1">
        <h2 className="typo-title-md text-on-surface">{title}</h2>
        <p className="text-xs leading-relaxed text-pretty text-on-surface-variant">{description}</p>
      </div>
      {children}
    </section>
  );
}
