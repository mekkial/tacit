"use client";

import type { ActionItemData } from "@/lib/types";
import { Card } from "@/components/ui/card";

export function ActionItemsPanel({
  items,
  onChange,
}: {
  items: ActionItemData[];
  onChange: (items: ActionItemData[]) => void;
}) {
  async function toggle(item: ActionItemData) {
    const nextStatus = item.status === "open" ? "done" : "open";
    onChange(items.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));

    const res = await fetch(`/api/action-items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      onChange(items.map((i) => (i.id === item.id ? { ...i, status: item.status } : i)));
    }
  }

  return (
    <Card className="p-6">
      <h2 className="font-medium text-ink">Action items</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No action items yet.</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5">
              <button
                onClick={() => toggle(item)}
                className={`mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded border text-[10px] ${
                  item.status === "done"
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-white"
                }`}
              >
                {item.status === "done" && "✓"}
              </button>
              <div className="min-w-0">
                <p
                  className={`text-sm ${
                    item.status === "done" ? "text-muted line-through" : "text-ink"
                  }`}
                >
                  {item.text}
                </p>
                {(item.assignee || item.dueDate) && (
                  <p className="mt-0.5 text-xs text-muted">
                    {item.assignee}
                    {item.assignee && item.dueDate && " · "}
                    {item.dueDate && new Date(item.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
