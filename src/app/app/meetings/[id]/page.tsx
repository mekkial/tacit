import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentWorkspace } from "@/lib/session";
import { MeetingView } from "@/components/app/meeting-view";

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { workspaceId } = await getCurrentWorkspace();

  const meeting = await db.meeting.findFirst({
    where: { id, workspaceId },
    include: {
      segments: { orderBy: { startMs: "asc" } },
      summary: true,
      actionItems: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!meeting) notFound();

  // Normalize to the same JSON shape the polling endpoint returns (dates as strings).
  return <MeetingView initialMeeting={JSON.parse(JSON.stringify(meeting))} />;
}
