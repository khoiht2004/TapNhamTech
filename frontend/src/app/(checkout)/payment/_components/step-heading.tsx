export function StepHeading({ step, title }: { step: number; title: string }) {
  return (
    <h2 className="flex items-center gap-2.5 typo-headline-sm text-on-surface">
      <span className="flex size-7 items-center justify-center rounded-sm bg-surface-high typo-title-sm text-primary" aria-hidden>
        {step}
      </span>
      {title}
    </h2>
  );
}
