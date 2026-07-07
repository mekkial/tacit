const STATUS_STYLES: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600",
  transcribing: "bg-amber-100 text-amber-700",
  transcribed: "bg-amber-100 text-amber-700",
  summarized: "bg-amber-100 text-amber-700",
  embedding: "bg-amber-100 text-amber-700",
  ready: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Queued",
  transcribing: "Transcribing",
  transcribed: "Summarizing",
  summarized: "Indexing",
  embedding: "Indexing",
  ready: "Ready",
  failed: "Failed",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        STATUS_STYLES[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {!["ready", "failed"].includes(status) && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export const TERMINAL_STATUSES = ["ready", "failed"];
