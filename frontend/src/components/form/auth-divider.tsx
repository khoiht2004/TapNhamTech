export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-px flex-1 bg-outline-variant" />
      <span className="text-xs text-on-surface-variant">{label}</span>
      <div className="h-px flex-1 bg-outline-variant" />
    </div>
  );
}
