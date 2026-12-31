import assert from "node:assert/strict";
import { test } from "node:test";
import { chunkSegments, formatTimestamp, locateInChunk } from "./chunking.ts";

const turn = (speakerLabel: string, startMs: number, text: string) => ({
  speakerLabel,
  startMs,
  endMs: startMs + 5000,
  text,
});

test("formats timestamps as minutes and seconds", () => {
  assert.equal(formatTimestamp(0), "0:00");
  assert.equal(formatTimestamp(65_900), "1:05");
  assert.equal(formatTimestamp(3_725_000), "62:05");
});

test("keeps speaker and time on every line of a chunk", () => {
  const [chunk] = chunkSegments([turn("Speaker A", 0, "Hello."), turn("Speaker B", 6000, "Hi.")]);
  assert.equal(chunk.text, "[Speaker A | 0:00] Hello.\n[Speaker B | 0:06] Hi.");
  assert.deepEqual([chunk.startMs, chunk.endMs], [0, 11_000]);
});

test("splits long meetings with overlap and loses nothing", () => {
  const turns = Array.from({ length: 30 }, (_, i) => turn("Speaker A", i * 10_000, `Turn ${i} ${"x".repeat(190)}`));
  const chunks = chunkSegments(turns);
  assert.ok(chunks.length > 1);
  for (const t of turns) assert.ok(chunks.some((c) => c.text.includes(t.text)));
  assert.ok(chunks[1].startMs < chunks[0].endMs, "neighbouring chunks overlap");
});

test("does not add a last chunk that only repeats the overlap", () => {
  const turns = Array.from({ length: 9 }, (_, i) => turn("Speaker A", i * 10_000, "y".repeat(200)));
  assert.equal(chunkSegments(turns).length, 1);
});

test("no speech gives no chunks", () => {
  assert.deepEqual(chunkSegments([]), []);
});

const [meeting] = chunkSegments([
  turn("Speaker A", 0, "Let's start the launch planning meeting."),
  turn("Speaker B", 19_000, "Support can process refunds by hand for two weeks."),
  turn("Speaker C", 95_000, "Mobile takes four seconds to load."),
]);

test("a citation points at the matching line, not the start of the chunk", () => {
  assert.equal(locateInChunk(meeting, "Who will process a refund?").startMs, 19_000);
  assert.equal(locateInChunk(meeting, "How long does mobile take to load?").startMs, 95_000);
});

test("on a tie the shorter, more focused line wins", () => {
  const [chunk] = chunkSegments([
    turn("Speaker A", 0, "Customers only see the price on the last step, and they should see it before they pick a time."),
    turn("Speaker B", 28_000, "The second thing is reminders."),
  ]);
  assert.equal(locateInChunk(chunk, "How will we remind customers?").startMs, 28_000);
});

test("falls back to the start of the chunk when no words match", () => {
  assert.equal(locateInChunk(meeting, "What about hiring?").startMs, 0);
  assert.equal(locateInChunk(meeting, "???").startMs, 0);
});

test("works for text that is not in Latin script", () => {
  const [urdu] = chunkSegments([turn("Speaker A", 0, "السلام علیکم"), turn("Speaker B", 8000, "بجٹ منظور ہو گیا")]);
  assert.equal(locateInChunk(urdu, "بجٹ").startMs, 8000);
});
