import { cache } from "react";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const verifySession = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in");
  }
  return { userId: session.user.id };
});

/**
 * Every meeting/workspace query must be scoped through this — the workspace id
 * always comes from the authenticated user's membership, never from client input.
 */
export const getCurrentWorkspace = cache(async () => {
  const { userId } = await verifySession();

  const membership = await db.workspaceMember.findFirst({
    where: { userId },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    redirect("/sign-in");
  }

  return {
    userId,
    workspaceId: membership.workspaceId,
    workspace: membership.workspace,
    role: membership.role,
  };
});

export class UnauthorizedError extends Error {}

/**
 * API-route variant: throws instead of redirecting, so route handlers can
 * return a proper 401 JSON response instead of a redirect a fetch() can't use.
 */
export async function requireWorkspace() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new UnauthorizedError("Not authenticated");
  }

  const membership = await db.workspaceMember.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    throw new UnauthorizedError("No workspace");
  }

  return {
    userId: session.user.id,
    workspaceId: membership.workspaceId,
    workspace: membership.workspace,
    role: membership.role,
  };
}

/**
 * Convenience wrapper for route handlers: returns the workspace context, or
 * a 401 NextResponse to return early — `if (ctx instanceof NextResponse) return ctx;`
 */
export async function requireWorkspaceOrResponse() {
  try {
    return await requireWorkspace();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
