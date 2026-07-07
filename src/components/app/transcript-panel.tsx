import type { MeetingSegmentData } from "@/lib/types";
import { Card } from "@/components/ui/card";

const SPEAKER_COLORS = ["text-brand", "text-teal-600", "text-amber-600", "text-rose-600"];

function speakerColor(label: string) {
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash = (hash + label.charCodeAt(i)) % SPEAKER_COLORS.length;
  return SPEAKER_COLORS[hash];
}

function formatTimestamp(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function TranscriptPanel({
  segments,
  onSeek,
}: {
  segments: MeetingSegmentData[];
  onSeek: (ms: number) => void;
}) {
  return (
    <Card className="p-6">
      <h2 className="font-medium text-ink">Transcript</h2>
      {segments.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Transcript will appear here once processing finishes.</p>
      ) : (
        <div className="mt-4 max-h-[560px] space-y-4 overflow-y-auto pr-2">
          {segments.map((s) => (
            <button
              key={s.id}
              onClick={() => onSeek(s.startMs)}
              className="block w-full rounded-lg p-2 text-left hover:bg-surface"
            >
              <div className="flex items-baseline gap-2">
                <span className={`text-sm font-semibold ${speakerColor(s.speakerLabel)}`}>
                  {s.speakerLabel}
                </span>
                <span className="font-mono text-xs text-muted">
                  {formatTimestamp(s.startMs)}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink">{s.text}</p>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
