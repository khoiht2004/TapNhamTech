export function StepHeading({ step, title }: { step: number; title: string }) {
  return (
    <h2 className="typo-headline-sm text-on-surface flex items-center gap-2.5">
      <span
        className="bg-surface-high typo-title-sm text-primary flex size-7 items-center justify-center rounded-sm"
        aria-hidden
      >
        {step}
      </span>
      {title}
    </h2>
  );
}
