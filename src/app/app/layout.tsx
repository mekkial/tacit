import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { getCurrentWorkspace } from "@/lib/session";
import { SignOutButton } from "@/components/app/sign-out-button";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { workspace } = await getCurrentWorkspace();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-surface">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-6">
            <Link href="/app">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-muted sm:flex">
              <Link href="/app" className="transition-colors hover:text-ink">
                Meetings
              </Link>
              <Link href="/app/search" className="transition-colors hover:text-ink">
                Search
              </Link>
              <Link href="/app/settings" className="transition-colors hover:text-ink">
                Settings
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-medium text-brand">
              {workspace.name}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
