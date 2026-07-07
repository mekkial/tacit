import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/meetings/[id]">
) {
  const authCtx = await requireWorkspaceOrResponse();
  if (authCtx instanceof NextResponse) return authCtx;
  const { workspaceId } = authCtx;
  const { id } = await ctx.params;

  const meeting = await db.meeting.findFirst({
    where: { id, workspaceId },
    include: {
      segments: { orderBy: { startMs: "asc" } },
      summary: true,
      actionItems: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!meeting) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(meeting);
}
