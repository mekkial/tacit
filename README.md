# Tacit: meeting recordings you can search and question

Decisions made in meetings get lost in long recordings. Tacit turns each recording into a transcript, a summary and a task list.
Then you can **ask a question across every meeting** and open the source recording to check the answer.

[![Tacit demo: upload a recording, get a summary and tasks, ask a question and open the source](docs/tacit-demo.gif)](docs/tacit-film.mp4)

**▶ [Watch the full film, with sound](docs/tacit-film.mp4)** (81 seconds)

*Recorded from the running app with computer-voiced sample meetings. Processing time is sped up.*

## What it does
- **Transcribes recordings** and tells the speakers apart.
- **Writes the summary**, key points, decisions and action items, with the person responsible when one is named.
- **Finds any moment** by exact words or by meaning.
- **Answers questions** about one meeting or all of them, with links to that part of the recording.
- **Exports** summaries to Markdown and tasks to CSV.
- **Keeps workspaces apart.** Every query is limited to the signed-in user's workspace.

| A processed meeting | One question across all meetings |
|---|---|
| ![Transcript with speakers beside the summary and key points](docs/meeting.png) | ![An answer that names the meeting and links to its recording](docs/ask.png) |

## How it works
```mermaid
flowchart LR
    U[Upload recording] --> T[Transcribe<br/>AssemblyAI] --> S[Summary and tasks<br/>Gemini]
    S --> E[Split and embed<br/>Gemini] --> DB[(PostgreSQL<br/>+ pgvector)]
    Q[Your question] --> R[Find matching passages] --> A[Streamed answer<br/>with sources]
    DB --> R
```

**Built with** Next.js 16, React 19, TypeScript, PostgreSQL with pgvector, Prisma, Auth.js, Tailwind CSS, Gemini and AssemblyAI.

**My role:** solo project. I designed the product and directed AI coding tools to help build it.

## Run it yourself
You need Node.js 24, PostgreSQL with the pgvector extension, and API keys for [AssemblyAI](https://www.assemblyai.com) and [Gemini](https://aistudio.google.com/apikey).

Create `.env.local`:
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/tacit
ASSEMBLYAI_API_KEY=...
GEMINI_API_KEY=...
AUTH_SECRET=...              # openssl rand -base64 33
AUTH_TRUST_HOST=true         # needed for `npm start` outside Vercel
STORAGE_DIR=./storage
```
Then:
```bash
npm install
npx prisma migrate deploy && npx prisma generate
npm run dev                  # http://localhost:3000
```

## Design choices
- Speaker turns are grouped into overlapping passages of about 450 tokens. Each line keeps its speaker and time, so sources can link back to the audio.
- Search combines meaning (vector similarity) with exact words, so names and numbers are found too.
- Processing runs in the background, and the page shows each stage as it finishes.

## Current limits
- Recordings are stored on the server's disk, and processing runs inside the web server. A larger deployment needs cloud storage and a job queue.
- Speakers with similar voices can be merged, and speakers appear as "Speaker A" rather than by name.
- There is no public live demo yet.
