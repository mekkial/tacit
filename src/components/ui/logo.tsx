export function Logo({ className = "", withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand to-indigo-800 text-white shrink-0">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor" />
          <rect x="6.5" y="4" width="3" height="11" rx="1" fill="currentColor" />
          <rect x="12" y="1" width="3" height="14" rx="1" fill="currentColor" />
        </svg>
      </span>
      {withWordmark && (
        <span className="font-display text-lg font-semibold tracking-tight text-ink">
          Cadence
        </span>
      )}
    </span>
  );
}
