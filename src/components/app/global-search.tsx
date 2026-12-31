"use client";

import { useState } from "react";
import Link from "next/link";
import { AnswerText } from "@/components/app/answer-text";
import { Card } from "@/components/ui/card";

type SearchResult = {
  chunkId: string;
  meetingId: string;
  meetingTitle: string;
  snippet: string;
  startMs: number;
  score: number;
  keyword: boolean;
};

type Citation = {
  chunkId: string;
  meetingId: string;
  meetingTitle: string;
  startMs: number;
};

type Message = { role: "user" | "assistant"; content: string; citations?: Citation[] };

type Mode = "find" | "ask";

function formatTimestamp(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function GlobalSearch() {
  const [mode, setMode] = useState<Mode>("find");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>();

  async function runFind(query: string) {
    setBusy(true);
    setSearched(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResults(data.results ?? []);
    } finally {
      setBusy(false);
    }
  }

  async function runAsk(question: string) {
    setBusy(true);
    setMessages((m) => [
      ...m,
      { role: "user", content: question },
      { role: "assistant", content: "" },
    ]);

    const res = await fetch("/api/chat", {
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

  function submit() {
    const q = input.trim();
    if (!q || busy) return;
    if (mode === "find") {
      runFind(q);
    } else {
      setInput("");
      runAsk(q);
    }
  }

  // de-dupe citations by meeting for a tidier source list
  function uniqueCitations(cites: Citation[] = []) {
    const seen = new Set<string>();
    return cites.filter((c) => {
      const key = `${c.meetingId}:${c.startMs}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 rounded-full border border-border bg-white p-1 text-sm w-fit">
        {(["find", "ask"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 font-medium transition-colors ${
              mode === m ? "bg-ink text-background" : "text-muted hover:text-ink"
            }`}
          >
            {m === "find" ? "Find a moment" : "Ask across meetings"}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={
            mode === "find"
              ? "Search every transcript — “enterprise pricing”, “launch date”…"
              : "Ask anything — “what did we decide about the pilot?”"
          }
          className="flex-1 rounded-full border border-border bg-white px-5 py-3 text-[15px] outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <button
          onClick={submit}
          disabled={busy || !input.trim()}
          className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-brand disabled:opacity-50"
        >
          {busy ? "…" : mode === "find" ? "Search" : "Ask"}
        </button>
      </div>

      {mode === "find" ? (
        <div className="space-y-3">
          {searched && !busy && results.length === 0 && (
            <Card className="p-8 text-center text-sm text-muted">
              No matches yet. Try different words, or upload more meetings.
            </Card>
          )}
          {results.map((r) => (
            <Link key={r.chunkId} href={`/app/meetings/${r.meetingId}?t=${r.startMs}`}>
              <Card className="p-5 transition-colors hover:border-brand/50">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-[15px] font-medium text-ink">
                    {r.meetingTitle}
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {r.keyword && (
                      <span className="rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-brand-hover">
                        exact
                      </span>
                    )}
                    <span className="font-mono text-xs text-muted">{formatTimestamp(r.startMs)}</span>
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">…{r.snippet}…</p>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {messages.length === 0 && (
            <Card className="p-8 text-sm text-muted">
              Ask a question and Tacit will answer from across every meeting in
              your workspace — with citations you can click to jump to the exact
              moment.
            </Card>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "text-right" : ""}>
              <div
                className={`inline-block max-w-[85%] rounded-2xl px-4 py-3 text-left text-sm leading-relaxed ${
                  m.role === "user" ? "bg-ink text-background" : "bg-white border border-border text-ink"
                }`}
              >
                {m.role === "assistant" && m.content ? (
                <AnswerText text={m.content} />
              ) : (
                m.content || (busy ? "…" : "")
              )}
              </div>
              {m.citations && m.citations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {uniqueCitations(m.citations).slice(0, 6).map((c) => (
                    <Link
                      key={`${c.chunkId}`}
                      href={`/app/meetings/${c.meetingId}?t=${c.startMs}`}
                      className="rounded-full border border-border px-2.5 py-1 text-xs text-muted transition-colors hover:border-brand hover:text-brand"
                    >
                      {c.meetingTitle} · {formatTimestamp(c.startMs)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
