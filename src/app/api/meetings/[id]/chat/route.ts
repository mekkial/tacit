import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireWorkspaceOrResponse } from "@/lib/session";
import { locateInChunk } from "@/lib/chunking";
import { embedQuery, streamChatAnswer } from "@/lib/gemini";

const bodySchema = z.object({
  question: z.string().min(1).max(2000),
  sessionId: z.string().optional(),
});

type RetrievedChunk = {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
  similarity: number;
};

function toVectorLiteral(values: number[]): string {
  return `[${values.join(",")}]`;
}

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/meetings/[id]/chat">
) {
  const authCtx = await requireWorkspaceOrResponse();
  if (authCtx instanceof NextResponse) return authCtx;
  const { userId, workspaceId } = authCtx;
  const { id: meetingId } = await ctx.params;

  const meeting = await db.meeting.findFirst({
    where: { id: meetingId, workspaceId },
  });
  if (!meeting) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { question } = parsed.data;

  let session = parsed.data.sessionId
    ? await db.chatSession.findFirst({
        where: { id: parsed.data.sessionId, meetingId, workspaceId },
      })
    : null;
  if (!session) {
    session = await db.chatSession.create({
      data: { meetingId, workspaceId, userId },
    });
  }

  const priorMessages = await db.chatMessage.findMany({
    where: { sessionId: session.id },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  await db.chatMessage.create({
    data: { sessionId: session.id, role: "user", content: question },
  });

  const queryEmbedding = await embedQuery(question);
  const chunks = await db.$queryRawUnsafe<RetrievedChunk[]>(
    `SELECT id, text, "startMs", "endMs", 1 - (embedding <=> $1::vector) AS similarity
     FROM "TranscriptChunk"
     WHERE "meetingId" = $2
     ORDER BY embedding <=> $1::vector
     LIMIT 8`,
    toVectorLiteral(queryEmbedding),
    meetingId
  );

  const contextBlock = chunks
    .map((c) => `[chunk:${c.id}]\n${c.text}`)
    .join("\n\n---\n\n");

  const systemPrompt = `You are answering questions about a single meeting transcript, "${meeting.title}". Use only the provided transcript excerpts to answer — if the answer isn't in them, say you don't know. Keep answers concise. When you reference something specific, mention which speaker said it and roughly when.

Transcript excerpts:
${contextBlock}`;

  const history = priorMessages.map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content }],
  }));

  const citations = chunks.map((c) => ({
    chunkId: c.id,
    startMs: locateInChunk(c, question).startMs,
    endMs: c.endMs,
    similarity: c.similarity,
  }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `event: meta\ndata: ${JSON.stringify({ sessionId: session!.id, citations })}\n\n`
        )
      );

      let fullText = "";
      try {
        for await (const piece of streamChatAnswer(systemPrompt, history, question)) {
          fullText += piece;
          controller.enqueue(
            encoder.encode(`event: token\ndata: ${JSON.stringify({ text: piece })}\n\n`)
          );
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Chat generation failed";
        controller.enqueue(
          encoder.encode(`event: error\ndata: ${JSON.stringify({ message })}\n\n`)
        );
      }

      await db.chatMessage.create({
        data: {
          sessionId: session!.id,
          role: "assistant",
          content: fullText,
          citations,
        },
      });

      controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
      controller.close();
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
