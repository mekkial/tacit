export function Logo({
  className = "",
  withWordmark = true,
}: {
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-ink text-brand shrink-0">
        {/* concentric arcs + dot: the "recall / echo" mark */}
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
          <circle cx="6" cy="10" r="1.8" fill="currentColor" />
          <path
            d="M10.5 6.4a5 5 0 0 1 0 7.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M13.4 4a8.6 8.6 0 0 1 0 12"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {withWordmark && (
        <span className="font-display text-[22px] font-medium lowercase tracking-tight text-ink">
          tacit
        </span>
      )}
    </span>
  );
}
