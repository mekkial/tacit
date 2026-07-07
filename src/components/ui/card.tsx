import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-border bg-white ${className}`}
      {...props}
    />
  );
}

export function Badge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-brand-chip px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand ${className}`}
    >
      {children}
    </span>
  );
}
