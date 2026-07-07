import {
  GoogleGenerativeAI,
  SchemaType,
  type Content,
  type Schema,
} from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const SUMMARY_MODEL = "gemini-2.5-flash";
export const CHAT_MODEL = "gemini-2.5-flash";
export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = 768;

export type StructuredSummary = {
  summary: string;
  key_points: string[];
  decisions: string[];
  action_items: { text: string; assignee: string | null; due_date: string | null }[];
};

const summarySchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    summary: { type: SchemaType.STRING },
    key_points: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    decisions: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    action_items: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          text: { type: SchemaType.STRING },
          assignee: { type: SchemaType.STRING, nullable: true },
          due_date: { type: SchemaType.STRING, nullable: true },
        },
        required: ["text"],
      },
    },
  },
  required: ["summary", "key_points", "decisions", "action_items"],
};

export async function summarizeTranscript(
  transcriptText: string
): Promise<StructuredSummary> {
  const model = genAI.getGenerativeModel({
    model: SUMMARY_MODEL,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: summarySchema,
    },
  });

  const prompt = `You are analyzing a meeting transcript. Extract a concise summary, key points, decisions made, and action items with assignees and due dates when mentioned. If no due date or assignee is stated, use null. due_date must be a concrete ISO 8601 date (YYYY-MM-DD) — if only a relative time like "Friday" or "next month" is mentioned and you cannot resolve it to a specific date, use null. Be accurate — do not invent names or dates that aren't in the transcript.

Transcript:
${transcriptText}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(text) as StructuredSummary;
}

// The installed SDK version predates `outputDimensionality`, so embeddings go
// through the REST API directly — gemini-embedding-001 defaults to 3072 dims,
// but our pgvector column is fixed at EMBEDDING_DIMENSIONS (768).
const EMBED_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const BATCH_SIZE = 100;
  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const res = await fetch(
      `${EMBED_API_BASE}/${EMBEDDING_MODEL}:batchEmbedContents?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: batch.map((text) => ({
            model: `models/${EMBEDDING_MODEL}`,
            content: { parts: [{ text }] },
            outputDimensionality: EMBEDDING_DIMENSIONS,
          })),
        }),
      }
    );
    if (!res.ok) {
      throw new Error(`Gemini embedding request failed: ${await res.text()}`);
    }
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    results.push(...data.embeddings.map((e) => e.values));
  }

  return results;
}

export async function embedQuery(text: string): Promise<number[]> {
  const res = await fetch(
    `${EMBED_API_BASE}/${EMBEDDING_MODEL}:embedContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: `models/${EMBEDDING_MODEL}`,
        content: { parts: [{ text }] },
        outputDimensionality: EMBEDDING_DIMENSIONS,
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini embedding request failed: ${await res.text()}`);
  }
  const data = (await res.json()) as { embedding: { values: number[] } };
  return data.embedding.values;
}

export async function* streamChatAnswer(
  systemPrompt: string,
  history: Content[],
  question: string
) {
  const model = genAI.getGenerativeModel({
    model: CHAT_MODEL,
    systemInstruction: systemPrompt,
  });

  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(question);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}
