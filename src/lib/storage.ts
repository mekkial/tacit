import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const STORAGE_DIR = process.env.STORAGE_DIR ?? "./storage/audio";

export async function saveAudioFile(
  meetingId: string,
  file: File
): Promise<string> {
  await mkdir(STORAGE_DIR, { recursive: true });
  const ext = path.extname(file.name) || ".mp3";
  const filePath = path.join(STORAGE_DIR, `${meetingId}${ext}`);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);
  return filePath;
}

export function resolveAudioPath(audioPath: string): string {
  return path.resolve(audioPath);
}
