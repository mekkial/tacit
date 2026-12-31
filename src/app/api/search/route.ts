import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";
import { locateInChunk } from "@/lib/chunking";
import { embedQuery } from "@/lib/gemini";

/**
 * Cross-meeting search — hybrid retrieval over every transcript chunk in the
 * workspace. Semantic results (pgvector cosine) are merged with keyword results
 * (Postgres ILIKE) so exact-phrase queries surface even when the embedding is
 * lukewarm. Everything is scoped to the caller's workspace at the SQL level.
 */

function toVectorLiteral(values: number[]): string {
  return `[${values.join(",")}]`;
}

type Row = {
  id: string;
  meetingId: string;
  meetingTitle: string;
  text: string;
  startMs: number;
  endMs: number;
  score: number;
};

export async function POST(request: Request) {
  const ctx = await requireWorkspaceOrResponse();
  if (ctx instanceof NextResponse) return ctx;
  const { workspaceId } = ctx;

  const body = await request.json().catch(() => ({}));
  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query) {
    return NextResponse.json({ results: [] });
  }

  const embedding = await embedQuery(query);

  // Semantic: nearest neighbours across the whole workspace.
  const semantic = await db.$queryRawUnsafe<Row[]>(
    `SELECT c.id, c."meetingId", m.title AS "meetingTitle", c.text,
            c."startMs", c."endMs",
            1 - (c.embedding <=> $1::vector) AS score
     FROM "TranscriptChunk" c
     JOIN "Meeting" m ON m.id = c."meetingId"
     WHERE c."workspaceId" = $2
     ORDER BY c.embedding <=> $1::vector
     LIMIT 12`,
    toVectorLiteral(embedding),
    workspaceId
  );

  // Keyword: literal substring matches, ranked flat but boosted on merge.
  const keyword = await db.$queryRawUnsafe<Row[]>(
    `SELECT c.id, c."meetingId", m.title AS "meetingTitle", c.text,
            c."startMs", c."endMs", 1.0 AS score
     FROM "TranscriptChunk" c
     JOIN "Meeting" m ON m.id = c."meetingId"
     WHERE c."workspaceId" = $1 AND c.text ILIKE $2
     LIMIT 12`,
    workspaceId,
    `%${query.replace(/[%_]/g, "\\$&")}%`
  );

  // Merge: a chunk that matches both ways is more relevant, so blend scores.
  const byId = new Map<string, Row & { keyword: boolean }>();
  for (const r of semantic) byId.set(r.id, { ...r, keyword: false });
  for (const r of keyword) {
    const existing = byId.get(r.id);
    if (existing) {
      existing.keyword = true;
      existing.score += 0.15;
    } else {
      byId.set(r.id, { ...r, score: 0.55, keyword: true });
    }
  }

  const results = [...byId.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((r) => {
      const moment = locateInChunk(r, query);
      return {
        chunkId: r.id,
        meetingId: r.meetingId,
        meetingTitle: r.meetingTitle,
        snippet: moment.text.slice(0, 260),
        startMs: moment.startMs,
        score: Math.round(r.score * 100) / 100,
        keyword: r.keyword,
      };
    });

  return NextResponse.json({ results });
}
