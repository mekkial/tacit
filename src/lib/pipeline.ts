import { db } from "@/lib/db";
import { transcribeAudioFile } from "@/lib/assemblyai";
import { chunkSegments } from "@/lib/chunking";
import { summarizeTranscript, embedTexts } from "@/lib/gemini";

function toVectorLiteral(values: number[]): string {
  return `[${values.join(",")}]`;
}

// The model sometimes returns relative dates ("Friday", "early September")
// that Date can't parse — treat anything non-parseable as no due date.
function parseDueDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
}

export async function runPipeline(meetingId: string): Promise<void> {
  try {
    const meeting = await db.meeting.findUniqueOrThrow({
      where: { id: meetingId },
    });

    // 1. Transcribe
    await db.meeting.update({
      where: { id: meetingId },
      data: { status: "transcribing" },
    });

    const { fullText, segments, raw } = await transcribeAudioFile(
      meeting.audioPath
    );

    await db.$transaction([
      db.transcript.create({
        data: { meetingId, fullText, rawJson: raw as object },
      }),
      db.transcriptSegment.createMany({
        data: segments.map((s) => ({
          meetingId,
          speakerLabel: s.speakerLabel,
          startMs: s.startMs,
          endMs: s.endMs,
          text: s.text,
        })),
      }),
      db.meeting.update({
        where: { id: meetingId },
        data: {
          status: "transcribed",
          durationSeconds: segments.length
            ? Math.round(segments[segments.length - 1].endMs / 1000)
            : null,
        },
      }),
    ]);

    // 2. Summarize + action items
    const structured = await summarizeTranscript(fullText);

    await db.$transaction([
      db.meetingSummary.create({
        data: {
          meetingId,
          summary: structured.summary,
          keyPoints: structured.key_points,
          decisions: structured.decisions,
          model: "gemini-2.5-flash",
        },
      }),
      db.actionItem.createMany({
        data: structured.action_items.map((item) => ({
          meetingId,
          text: item.text,
          assignee: item.assignee,
          dueDate: parseDueDate(item.due_date),
        })),
      }),
      db.meeting.update({
        where: { id: meetingId },
        data: { status: "summarized" },
      }),
    ]);

    // 3. Chunk + embed
    await db.meeting.update({
      where: { id: meetingId },
      data: { status: "embedding" },
    });

    const chunks = chunkSegments(segments);
    if (chunks.length > 0) {
      const embeddings = await embedTexts(chunks.map((c) => c.text));

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = embeddings[i];
        const id = `chk_${meetingId}_${i}_${Date.now().toString(36)}`;
        await db.$executeRawUnsafe(
          `INSERT INTO "TranscriptChunk" (id, "meetingId", "workspaceId", "chunkIndex", text, "startMs", "endMs", embedding)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::vector)`,
          id,
          meetingId,
          meeting.workspaceId,
          i,
          chunk.text,
          chunk.startMs,
          chunk.endMs,
          toVectorLiteral(embedding)
        );
      }
    }

    await db.meeting.update({
      where: { id: meetingId },
      data: { status: "ready" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await db.meeting.update({
      where: { id: meetingId },
      data: { status: "failed", error: message },
    });
  }
}
