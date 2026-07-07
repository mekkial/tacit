import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";
import { saveAudioFile } from "@/lib/storage";
import { runPipeline } from "@/lib/pipeline";

export async function POST(request: Request) {
  const ctx = await requireWorkspaceOrResponse();
  if (ctx instanceof NextResponse) return ctx;
  const { userId, workspaceId } = ctx;

  const formData = await request.formData();
  const file = formData.get("audio");
  const title = (formData.get("title") as string | null)?.trim();

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
  }

  const MAX_SIZE = 500 * 1024 * 1024; // 500MB
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 500MB)" }, { status: 400 });
  }

  const meeting = await db.meeting.create({
    data: {
      workspaceId,
      uploadedById: userId,
      title: title || file.name.replace(/\.[^/.]+$/, ""),
      audioPath: "", // set right after we know the meeting id
      status: "pending",
    },
  });

  const audioPath = await saveAudioFile(meeting.id, file);
  await db.meeting.update({
    where: { id: meeting.id },
    data: { audioPath },
  });

  // Fire-and-forget: pipeline runs asynchronously, client polls for status.
  runPipeline(meeting.id).catch((err) => {
    console.error(`Pipeline failed for meeting ${meeting.id}:`, err);
  });

  return NextResponse.json({ id: meeting.id }, { status: 201 });
}
