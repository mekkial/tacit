import { AssemblyAI } from "assemblyai";

const client = new AssemblyAI({ apiKey: process.env.ASSEMBLYAI_API_KEY! });

export type DiarizedSegment = {
  speakerLabel: string;
  startMs: number;
  endMs: number;
  text: string;
};

export type TranscriptionResult = {
  fullText: string;
  segments: DiarizedSegment[];
  raw: unknown;
};

export async function transcribeAudioFile(
  filePath: string
): Promise<TranscriptionResult> {
  const transcript = await client.transcripts.transcribe({
    audio: filePath,
    speaker_labels: true,
    punctuate: true,
    format_text: true,
  });

  if (transcript.status === "error") {
    throw new Error(transcript.error ?? "AssemblyAI transcription failed");
  }

  const segments: DiarizedSegment[] = (transcript.utterances ?? []).map((u) => ({
    speakerLabel: `Speaker ${u.speaker}`,
    startMs: u.start,
    endMs: u.end,
    text: u.text,
  }));

  return {
    fullText: transcript.text ?? "",
    segments,
    raw: transcript,
  };
}
