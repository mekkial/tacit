import { db } from "@/lib/db";
import { getCurrentWorkspace } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function SettingsPage() {
  const { workspace } = await getCurrentWorkspace();

  const members = await db.workspaceMember.findMany({
    where: { workspaceId: workspace.id },
    include: { user: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your workspace.</p>
      </div>

      <Card className="p-6">
        <h2 className="font-medium text-ink">Workspace</h2>
        <p className="mt-1 text-sm text-muted">{workspace.name}</p>
      </Card>

      <Card className="p-6">
        <h2 className="font-medium text-ink">Members</h2>
        <ul className="mt-3 divide-y divide-border">
          {members.map((m) => (
            <li key={m.userId} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-ink">{m.user.name ?? m.user.email}</p>
                <p className="text-xs text-muted">{m.user.email}</p>
              </div>
              <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-medium capitalize text-brand">
                {m.role}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex items-center justify-between gap-4 border-brand-chip bg-brand-light p-6">
        <div>
          <h2 className="font-medium text-ink">Free plan</h2>
          <p className="mt-1 text-sm text-muted">60 minutes of transcription / month.</p>
        </div>
        <Button disabled>Upgrade — coming soon</Button>
      </Card>
    </div>
  );
}
