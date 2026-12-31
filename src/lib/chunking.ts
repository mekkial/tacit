import type { DiarizedSegment } from "./assemblyai";

const TARGET_CHUNK_CHARS = 1800; // ~450 tokens
const OVERLAP_CHARS = 200; // ~50 tokens

export type Chunk = {
  text: string;
  startMs: number;
  endMs: number;
};

/** Groups speaker turns into overlapping chunks. Each line keeps its speaker and timestamp. */
export function chunkSegments(segments: DiarizedSegment[]): Chunk[] {
  if (segments.length === 0) return [];

  const chunks: Chunk[] = [];
  let buffer: DiarizedSegment[] = [];
  let bufferChars = 0;
  let added = 0; // segments in the buffer that no chunk contains yet

  const flush = () => {
    if (added === 0) return;
    chunks.push({
      text: buffer
        .map((s) => `[${s.speakerLabel} | ${formatTimestamp(s.startMs)}] ${s.text}`)
        .join("\n"),
      startMs: buffer[0].startMs,
      endMs: buffer[buffer.length - 1].endMs,
    });
    added = 0;
  };

  for (const segment of segments) {
    buffer.push(segment);
    bufferChars += segment.text.length;
    added++;

    if (bufferChars >= TARGET_CHUNK_CHARS) {
      flush();
      // keep the tail of the buffer (by char budget) as overlap for the next chunk
      let overlapChars = 0;
      const tail: DiarizedSegment[] = [];
      for (let i = buffer.length - 1; i >= 0 && overlapChars < OVERLAP_CHARS; i--) {
        tail.unshift(buffer[i]);
        overlapChars += buffer[i].text.length;
      }
      buffer = tail;
      bufferChars = overlapChars;
    }
  }
  flush();

  return chunks;
}

export function formatTimestamp(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

const LINE = /^\[(.+) \| (\d+):(\d{2})\] (.*)$/;
const STOP_WORDS = new Set(
  "a an the and or but of to in on at for from with about by is are was were be been do does did we you they he she it i our your their this that these those what who whom when where why how which will would can could should have has had not no any all there".split(" ")
);

/** Lower-case words without filler, cut to a short stem so "refunds" matches "refund". */
function keywords(text: string): string[] {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return [...new Set(words.filter((w) => !STOP_WORDS.has(w)).map((w) => (w.length > 5 ? w.slice(0, 5) : w)))];
}

/**
 * A chunk covers a minute or more of audio, so its start is a poor citation.
 * Returns the line in the chunk that shares the most words with the query, or
 * the start of the chunk when nothing matches. On a tie the shorter line wins:
 * it is more likely to be about the query than a long turn that mentions it.
 */
export function locateInChunk(
  chunk: { text: string; startMs: number },
  query: string
): { startMs: number; text: string } {
  const wanted = keywords(query);
  const lines = chunk.text.split("\n").flatMap((line) => {
    const m = LINE.exec(line);
    return m ? [{ startMs: (Number(m[2]) * 60 + Number(m[3])) * 1000, text: m[4] }] : [];
  });
  const fallback = { startMs: chunk.startMs, text: lines.map((l) => l.text).join(" ") || chunk.text };

  let best = fallback;
  let bestScore = 0;
  for (const line of lines) {
    const present = new Set(keywords(line.text));
    const score = wanted.filter((w) => present.has(w)).length;
    if (score > bestScore || (score > 0 && score === bestScore && line.text.length < best.text.length)) {
      best = line;
      bestScore = score;
    }
  }
  return best;
}
