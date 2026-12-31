"use client";

import { useState } from "react";
import { AnswerText } from "@/components/app/answer-text";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Citation = { chunkId: string; startMs: number; endMs: number; similarity: number };
type Message = { role: "user" | "assistant"; content: string; citations?: Citation[] };

function formatTimestamp(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function ChatPanel({
  meetingId,
  onCitationClick,
}: {
  meetingId: string;
  onCitationClick: (ms: number) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function send() {
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", content: question }, { role: "assistant", content: "" }]);

    const res = await fetch(`/api/meetings/${meetingId}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, sessionId }),
    });

    if (!res.body) {
      setBusy(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const raw of events) {
        const eventLine = raw.split("\n").find((l) => l.startsWith("event:"));
        const dataLine = raw.split("\n").find((l) => l.startsWith("data:"));
        if (!eventLine || !dataLine) continue;
        const event = eventLine.replace("event:", "").trim();
        const data = JSON.parse(dataLine.replace("data:", "").trim());

        if (event === "meta") {
          setSessionId(data.sessionId);
          setMessages((m) => {
            const next = [...m];
            next[next.length - 1] = { ...next[next.length - 1], citations: data.citations };
            return next;
          });
        } else if (event === "token") {
          setMessages((m) => {
            const next = [...m];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, content: last.content + data.text };
            return next;
          });
        }
      }
    }

    setBusy(false);
  }

  return (
    <Card className="p-6">
      <h2 className="font-medium text-ink">Ask about this meeting</h2>

      <div className="mt-4 max-h-96 space-y-4 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-sm text-muted">
            Ask a question — e.g. &quot;what did we decide about pricing?&quot;
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div
              className={`inline-block max-w-[85%] rounded-xl px-4 py-2.5 text-left text-sm ${
                m.role === "user" ? "bg-brand text-white" : "bg-surface text-ink"
              }`}
            >
              {m.role === "assistant" && m.content ? (
                <AnswerText text={m.content} />
              ) : (
                m.content || (busy ? "…" : "")
              )}
            </div>
            {m.citations && m.citations.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {m.citations.slice(0, 5).map((c) => (
                  <button
                    key={c.chunkId}
                    onClick={() => onCitationClick(c.startMs)}
                    className="rounded-full border border-border px-2 py-0.5 font-mono text-xs text-muted hover:border-brand hover:text-brand"
                  >
                    {formatTimestamp(c.startMs)}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question…"
          disabled={busy}
          className="flex-1 rounded-lg border border-border px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <Button onClick={send} disabled={busy || !input.trim()}>
          Ask
        </Button>
      </div>
    </Card>
  );
}
