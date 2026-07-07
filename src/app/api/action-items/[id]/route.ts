import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";

const patchSchema = z.object({
  status: z.enum(["open", "done"]),
});

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/action-items/[id]">
) {
  const authCtx = await requireWorkspaceOrResponse();
  if (authCtx instanceof NextResponse) return authCtx;
  const { workspaceId } = authCtx;
  const { id } = await ctx.params;

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const item = await db.actionItem.findFirst({
    where: { id, meeting: { workspaceId } },
  });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.actionItem.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json(updated);
}
