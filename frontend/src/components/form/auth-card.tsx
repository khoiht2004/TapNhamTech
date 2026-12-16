import type { ReactNode } from "react";

type AuthCardProps = { title: string; description?: string; children: ReactNode };

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <section className="flex w-full max-w-md flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-6 sm:p-8">
      <header className="flex flex-col gap-1 text-center">
        <h1 className="typo-headline-md text-on-surface">{title}</h1>
        {description && <p className="text-sm text-on-surface-variant">{description}</p>}
      </header>
      {children}
    </section>
  );
}
