import { NextResponse } from "next/server";
import { createReadStream, statSync } from "node:fs";
import { Readable } from "node:stream";
import path from "node:path";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";

const MIME_BY_EXT: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".ogg": "audio/ogg",
  ".webm": "audio/webm",
};

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/audio/[id]">
) {
  const authCtx = await requireWorkspaceOrResponse();
  if (authCtx instanceof NextResponse) return authCtx;
  const { workspaceId } = authCtx;
  const { id } = await ctx.params;

  const meeting = await db.meeting.findFirst({
    where: { id, workspaceId },
    select: { audioPath: true },
  });
  if (!meeting || !meeting.audioPath) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.resolve(meeting.audioPath);
  const stat = statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";

  const stream = Readable.toWeb(
    createReadStream(filePath)
  ) as ReadableStream<Uint8Array>;

  return new NextResponse(stream, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": stat.size.toString(),
      "Accept-Ranges": "bytes",
    },
  });
}
