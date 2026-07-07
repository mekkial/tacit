import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#" },
];

const FEATURES = [
  {
    title: "Summaries & decisions",
    desc: "Structured recaps with key points and decisions, not fluff.",
    icon: "📝",
  },
  {
    title: "Action items with owners",
    desc: "Auto-extracted tasks, assignees and due dates you can check off.",
    icon: "✅",
  },
  {
    title: "Cross-meeting search",
    desc: "Semantic + keyword search across every call in your workspace.",
    icon: "🔍",
  },
  {
    title: "Private by default",
    desc: "Per-workspace isolation — your recordings never leave your data.",
    icon: "🛡️",
    dark: true,
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted sm:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.label} href={link.href} className="hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="hidden text-sm font-medium text-ink sm:block">
              Sign in
            </Link>
            <ButtonLink href="/sign-up" size="md">
              Start free →
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,_theme(colors.brand-light),_transparent_55%)] px-6 pt-16 pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
            <div className="animate-fade-up">
              <Badge>NEW · CHAT WITH ANY MEETING</Badge>
              <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
                Every meeting,
                <br />
                instantly searchable.
              </h1>
              <p className="mt-6 max-w-md text-lg text-muted">
                Cadence turns your recordings into transcripts, summaries and
                action items — then lets you ask questions across all of
                them.
              </p>
              <div className="mt-8 flex items-center gap-3">
                <ButtonLink href="/sign-up" size="lg">
                  Start free →
                </ButtonLink>
                <ButtonLink href="#product" variant="secondary" size="lg">
                  Book a demo
                </ButtonLink>
              </div>
            </div>

            <Card className="animate-fade-up p-5 shadow-xl shadow-indigo-100/60 [animation-delay:150ms]">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-ink">Q3 Pricing Sync</span>
              </div>
              <div className="mt-4 space-y-3 font-mono text-[13px] leading-relaxed">
                <p>
                  <span className="font-semibold text-brand">SARA</span>{" "}
                  <span className="text-muted">Let&apos;s cap the enterprise tier at fifty seats for now.</span>
                </p>
                <p>
                  <span className="font-semibold text-teal-600">MARCO</span>{" "}
                  <span className="text-muted">Agreed — and revisit after the pilot.</span>
                </p>
              </div>
              <div className="mt-5 rounded-xl bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Action items
                </p>
                <ul className="mt-2 space-y-2 text-sm text-ink">
                  <li className="flex items-center gap-2">
                    <span className="grid h-4 w-4 place-items-center rounded border border-brand bg-brand-light text-[10px] text-brand">✓</span>
                    Cap enterprise at 50 seats — Marco
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-border" />
                    Draft pilot review doc
                  </li>
                </ul>
              </div>
            </Card>
          </div>
        </section>

        <section className="border-y border-border bg-surface px-6 py-10">
          <p className="mx-auto max-w-6xl text-center text-xs font-medium uppercase tracking-widest text-muted">
            Powering knowledge at
          </p>
          <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-x-12 gap-y-4 text-lg text-muted/70">
            <span>◆ Northwind</span>
            <span>Acme Corp</span>
            <span>▲ Vantage</span>
            <span>Lumen&amp;Co</span>
            <span>◎ Beacon</span>
            <span>Fieldnote</span>
          </div>
        </section>

        <section id="product" className="px-6 py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Everything after the call
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
              One workspace for every conversation
            </h2>
            <p className="mt-4 text-muted">
              From raw audio to answers — Cadence handles the tedious middle
              so your team keeps the knowledge, not just the recording.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl gap-5 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Card
                key={f.title}
                className={`p-6 ${
                  f.dark ? "border-transparent bg-dark-surface text-white" : ""
                }`}
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-lg text-lg ${
                    f.dark ? "bg-white/10" : "bg-brand-light"
                  }`}
                >
                  {f.icon}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className={`mt-2 text-sm ${f.dark ? "text-white/70" : "text-muted"}`}>
                  {f.desc}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section id="pricing" className="px-6 pb-24">
          <Card className="mx-auto max-w-4xl bg-gradient-to-br from-brand to-indigo-800 p-12 text-center text-white">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Never lose a decision in a recording again.
            </h2>
            <p className="mt-3 text-white/80">
              Join teams turning meetings into knowledge with Cadence.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink
                href="/sign-up"
                size="lg"
                className="bg-white text-brand hover:bg-white/90"
                variant="secondary"
              >
                Start free →
              </ButtonLink>
              <ButtonLink
                href="#product"
                size="lg"
                variant="secondary"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                Book a demo
              </ButtonLink>
            </div>
          </Card>
        </section>
      </main>

      <footer className="bg-dark-surface px-6 py-16 text-white/70">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo className="[&_span]:text-white" />
              <p className="mt-4 max-w-xs text-sm text-white/50">
                Meeting intelligence for teams who&apos;d rather ask than
                rewatch.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">Product</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>Features</li>
                <li>Pricing</li>
                <li>Live demo</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">Company</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>About</li>
                <li>Blog</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">Legal</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>Privacy</li>
                <li>Terms</li>
                <li>Security</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
            <span>© {new Date().getFullYear()} Cadence Labs, Inc.</span>
            <span>Made for teams who take notes so you don&apos;t have to.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
