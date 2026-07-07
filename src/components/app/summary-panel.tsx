import type { MeetingSummaryData } from "@/lib/types";
import { Card } from "@/components/ui/card";

export function SummaryPanel({ summary }: { summary: MeetingSummaryData }) {
  return (
    <Card className="p-6">
      <h2 className="font-medium text-ink">Summary</h2>
      {!summary ? (
        <p className="mt-3 text-sm text-muted">Summary will appear here once processing finishes.</p>
      ) : (
        <div className="mt-3 space-y-4">
          <p className="text-sm text-ink">{summary.summary}</p>

          {summary.keyPoints.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Key points</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink">
                {summary.keyPoints.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-brand">•</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.decisions.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Decisions</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink">
                {summary.decisions.map((d, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-600">✓</span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
