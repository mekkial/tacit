"use client";

import type { ActionItemData, MeetingSummaryData } from "@/lib/types";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slug(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "meeting";
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export function ExportButtons({
  title,
  summary,
  actionItems,
}: {
  title: string;
  summary: MeetingSummaryData;
  actionItems: ActionItemData[];
}) {
  function exportMarkdown() {
    const lines = [`# ${title}`, ""];
    if (summary) {
      lines.push(summary.summary, "");
      if (summary.keyPoints.length) {
        lines.push("## Key points", "");
        summary.keyPoints.forEach((p) => lines.push(`- ${p}`));
        lines.push("");
      }
      if (summary.decisions.length) {
        lines.push("## Decisions", "");
        summary.decisions.forEach((d) => lines.push(`- ${d}`));
        lines.push("");
      }
    }
    if (actionItems.length) {
      lines.push("## Action items", "");
      actionItems.forEach((a) => {
        const meta = [a.assignee, a.dueDate ? new Date(a.dueDate).toLocaleDateString() : null]
          .filter(Boolean)
          .join(" · ");
        lines.push(`- [${a.status === "done" ? "x" : " "}] ${a.text}${meta ? ` (${meta})` : ""}`);
      });
      lines.push("");
    }
    download(`${slug(title)}.md`, lines.join("\n"), "text/markdown");
  }

  function exportCsv() {
    const rows = [
      ["Task", "Assignee", "Due date", "Status"].map(csvCell).join(","),
      ...actionItems.map((a) =>
        [
          a.text,
          a.assignee ?? "",
          a.dueDate ? new Date(a.dueDate).toISOString().slice(0, 10) : "",
          a.status,
        ]
          .map(csvCell)
          .join(",")
      ),
    ];
    download(`${slug(title)}-action-items.csv`, rows.join("\n"), "text/csv");
  }

  const base =
    "rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink/[0.04] disabled:opacity-40 disabled:pointer-events-none";

  return (
    <div className="flex items-center gap-2">
      <button className={base} onClick={exportMarkdown} disabled={!summary}>
        ↓ Summary .md
      </button>
      <button className={base} onClick={exportCsv} disabled={actionItems.length === 0}>
        ↓ Tasks .csv
      </button>
    </div>
  );
}
