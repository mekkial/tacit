# Tacit

**The knowledge inside every meeting.** Tacit ingests meeting recordings,
produces speaker-labelled transcripts, writes structured summaries and action
items, and lets you **chat with a meeting** or **ask a question across every
meeting** in your workspace — with citations that jump to the exact moment.

> Rebranded from "Cadence" — same engine, editorial redesign, plus cross-meeting
> search & ask, export, and citation deep-links.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React 19) + TypeScript |
| Styling | Tailwind CSS v4 — editorial/warm design system, Fraunces serif |
| Auth | Auth.js v5 (credentials) |
| DB | PostgreSQL 17 + **pgvector** (768-dim embeddings) via Prisma 7 |
| Transcription | AssemblyAI (diarized) |
| LLM + embeddings | Google Gemini (`gemini-2.5-flash`, `gemini-embedding-001`) |
| Storage | Local filesystem (`STORAGE_DIR`) |

## How it works

```
upload ─▶ AssemblyAI transcribe ─▶ Gemini summary + action items
       ─▶ chunk + embed (pgvector) ─▶ status: ready
```

- **Per-meeting RAG chat** (`/api/meetings/[id]/chat`) — cosine top-K over that
  meeting's chunks, streamed answer with timestamp citations.
- **Cross-meeting search** (`/api/search`) — hybrid **semantic (pgvector) +
  keyword (ILIKE)** retrieval across the whole workspace, merged and re-ranked.
- **Ask across all meetings** (`/api/chat`) — workspace-wide RAG; every citation
  carries the meeting title + timestamp and deep-links to `?t=<ms>`.
- Every query is scoped to the caller's workspace at the SQL level.

## Run it

Full instructions are in [`../run.txt`](../run.txt). Short version:

```bash
createdb cadence_dev          # Postgres 17 + pgvector must be running
cd app
npm install
npx prisma migrate deploy && npx prisma generate
npm run dev                   # http://localhost:3000
```

Secrets live in `app/.env.local` (`DATABASE_URL`, `ASSEMBLYAI_API_KEY`,
`GEMINI_API_KEY`, `AUTH_SECRET`, `STORAGE_DIR`) and are already set for this copy.

## Notable engineering

- **Chunking** groups diarized turns to ~450 tokens with ~50-token overlap,
  preserving `[Speaker | mm:ss]` metadata for citations.
- **Embeddings** call the Gemini REST API directly with
  `outputDimensionality: 768` (the installed SDK predates the param).
- **Async pipeline** is fire-and-forget with per-stage status the UI polls.
