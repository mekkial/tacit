import { parseAnswer } from "@/lib/markdown";

/** Shows a chat answer with its bullets and bold text. Content stays plain text, never HTML. */
export function AnswerText({ text }: { text: string }) {
  return (
    <div className="space-y-1.5">
      {parseAnswer(text).map((block, i) => (
        <p key={i} className={block.bullet ? "relative pl-4 before:absolute before:left-0 before:content-['•']" : ""}>
          {block.parts.map((part, j) => (part.bold ? <strong key={j}>{part.text}</strong> : part.text))}
        </p>
      ))}
    </div>
  );
}
