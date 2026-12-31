"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { MeetingData } from "@/lib/types";
import { StatusBadge, TERMINAL_STATUSES } from "@/components/app/status-badge";
import { Card } from "@/components/ui/card";
import { TranscriptPanel } from "@/components/app/transcript-panel";
import { SummaryPanel } from "@/components/app/summary-panel";
import { ActionItemsPanel } from "@/components/app/action-items-panel";
import { ChatPanel } from "@/components/app/chat-panel";
import { ExportButtons } from "@/components/app/export-buttons";

const STAGE_COPY: Record<string, string> = {
  pending: "Queued for transcription…",
  transcribing: "Transcribing audio and identifying speakers…",
  transcribed: "Writing summary and extracting action items…",
  summarized: "Indexing transcript for chat and search…",
  embedding: "Indexing transcript for chat and search…",
};

export function MeetingView({ initialMeeting }: { initialMeeting: MeetingData }) {
  const [meeting, setMeeting] = useState(initialMeeting);
  const audioRef = useRef<HTMLAudioElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Deep-link from a cross-meeting citation: ?t=<ms> jumps straight to the moment.
  const deepLinkMs = searchParams.get("t");
  useEffect(() => {
    if (!deepLinkMs || meeting.segments.length === 0) return;
    const ms = Number(deepLinkMs);
    if (Number.isNaN(ms)) return;
    const el = audioRef.current;
    if (!el) return;
    const seek = () => {
      el.currentTime = ms / 1000;
      el.play().catch(() => {});
    };
    if (el.readyState >= 1) seek();
    else el.addEventListener("loadedmetadata", seek, { once: true });
  }, [deepLinkMs, meeting.segments.length]);

  useEffect(() => {
    if (TERMINAL_STATUSES.includes(meeting.status)) return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/meetings/${meeting.id}`);
      if (!res.ok) return;
      const data: MeetingData = await res.json();
      setMeeting(data);
      if (TERMINAL_STATUSES.includes(data.status)) {
        router.refresh();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [meeting.id, meeting.status, router]);

  function seekTo(ms: number) {
    if (audioRef.current) {
      audioRef.current.currentTime = ms / 1000;
      audioRef.current.play().catch(() => {});
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">{meeting.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {new Date(meeting.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {meeting.status === "ready" && (
            <ExportButtons
              title={meeting.title}
              summary={meeting.summary}
              actionItems={meeting.actionItems}
            />
          )}
          <StatusBadge status={meeting.status} />
        </div>
      </div>

      {meeting.status === "failed" && (
        <Card className="border-red-200 bg-red-50 p-5 text-sm text-red-700">
          Something went wrong processing this meeting
          {meeting.error ? `: ${meeting.error}` : "."}
        </Card>
      )}

      {!TERMINAL_STATUSES.includes(meeting.status) && (
        <Card className="flex items-center gap-3 border-brand-chip bg-brand-light p-5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
          <p className="text-sm font-medium text-brand">
            {STAGE_COPY[meeting.status] ?? "Processing…"}
          </p>
        </Card>
      )}

      {meeting.segments.length > 0 && (
        <audio ref={audioRef} controls className="w-full rounded-lg">
          <source src={`/api/audio/${meeting.id}`} />
        </audio>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TranscriptPanel segments={meeting.segments} onSeek={seekTo} />
        </div>
        <div className="space-y-6">
          <SummaryPanel summary={meeting.summary} />
          <ActionItemsPanel
            items={meeting.actionItems}
            onChange={(items) => setMeeting((m) => ({ ...m, actionItems: items }))}
          />
        </div>
      </div>

      {meeting.status === "ready" && (
        <ChatPanel meetingId={meeting.id} onCitationClick={seekTo} />
      )}
    </div>
  );
}
