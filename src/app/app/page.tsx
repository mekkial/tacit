import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentWorkspace } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/app/status-badge";
import { UploadDropzone } from "@/components/app/upload-dropzone";

function formatDuration(seconds: number | null) {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default async function DashboardPage() {
  const { workspaceId } = await getCurrentWorkspace();

  const meetings = await db.meeting.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { actionItems: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Meetings</h1>
        <p className="mt-1 text-sm text-muted">
          Upload a recording to get a transcript, summary and action items.
        </p>
      </div>

      <UploadDropzone />

      {meetings.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted">
          No meetings yet — upload your first recording above.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meetings.map((meeting) => (
            <Link key={meeting.id} href={`/app/meetings/${meeting.id}`}>
              <Card className="h-full p-5 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-ink line-clamp-2">{meeting.title}</h3>
                  <StatusBadge status={meeting.status} />
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                  <span>{formatDuration(meeting.durationSeconds)}</span>
                  <span>·</span>
                  <span>{meeting.createdAt.toLocaleDateString()}</span>
                  {meeting._count.actionItems > 0 && (
                    <>
                      <span>·</span>
                      <span>{meeting._count.actionItems} action items</span>
                    </>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
