export type Inline = { text: string; bold: boolean };
export type Block = { bullet: boolean; parts: Inline[] };

/** Parses the small part of Markdown the chat model uses: paragraphs, bullets and bold. */
export function parseAnswer(text: string): Block[] {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const bullet = /^\s*(?:[*\-•]|\d+\.)\s+/.exec(line);
      const body = bullet ? line.slice(bullet[0].length) : line.trim();
      const parts = body
        .split(/(\*\*.+?\*\*)/)
        .filter(Boolean)
        .map((p) => (/^\*\*.+\*\*$/.test(p) ? { text: p.slice(2, -2), bold: true } : { text: p, bold: false }));
      return { bullet: bullet !== null, parts };
    });
}
