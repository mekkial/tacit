import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
];

const FEATURES = [
  {
    no: "01",
    title: "Summaries that keep the decisions",
    desc: "Structured recaps with the key points and the decisions actually made — not a wall of bullet points.",
  },
  {
    no: "02",
    title: "Action items, with owners",
    desc: "Every task auto-extracted with its assignee and due date, ready to check off the moment the call ends.",
  },
  {
    no: "03",
    title: "Ask across every meeting",
    desc: "Semantic search over your whole workspace. “What did we decide about pricing last quarter?” — answered, with citations.",
  },
  {
    no: "04",
    title: "Private by default",
    desc: "Per-workspace isolation. Your recordings and transcripts never leave your data.",
  },
];

const STEPS = [
  { k: "Upload", v: "Drop in any recording. We transcribe it with speaker labels in the background." },
  { k: "Understand", v: "A concise summary, the decisions, and the action items — written for you automatically." },
  { k: "Interrogate", v: "Chat with one meeting or ask a question across all of them, with jump-to-the-moment citations." },
];

export default function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <nav className="hidden items-center gap-9 text-sm text-muted md:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.label} href={link.href} className="transition-colors hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="hidden text-sm font-medium text-ink hover:text-brand sm:block">
              Sign in
            </Link>
            <ButtonLink href="/sign-up" size="md">
              Start free →
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden px-6 pt-20 pb-24">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,_theme(colors.brand-light),_transparent_70%)] opacity-90"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="animate-fade-up">
              <Badge>Meeting intelligence</Badge>
              <h1 className="mt-7 font-display text-[3.4rem] font-normal leading-[0.98] tracking-tight text-ink sm:text-[4.5rem]">
                The knowledge
                <br />
                inside every
                <br />
                <span className="italic text-brand">meeting.</span>
              </h1>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
                Tacit listens so you don&apos;t have to. Recordings become
                transcripts, summaries and action items — then you simply
                <span className="text-ink"> ask</span> across all of them.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href="/sign-up" size="lg">
                  Start free →
                </ButtonLink>
                <ButtonLink href="#how" variant="secondary" size="lg">
                  See how it works
                </ButtonLink>
              </div>
              <p className="mt-5 text-xs uppercase tracking-[0.16em] text-muted">
                No credit card · 60 free minutes / month
              </p>
            </div>

            <Card className="animate-fade-up overflow-hidden p-0 shadow-[0_30px_60px_-25px_rgba(30,20,10,0.35)] [animation-delay:150ms]">
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand" />
                  <span className="text-sm font-medium text-ink">Q3 Pricing Sync</span>
                </div>
                <span className="font-mono text-xs text-muted">24:18</span>
              </div>
              <div className="space-y-3 px-5 py-4 font-mono text-[13px] leading-relaxed">
                <p>
                  <span className="font-semibold text-brand">SARA</span>{" "}
                  <span className="text-muted">Let&apos;s cap the enterprise tier at fifty seats for now.</span>
                </p>
                <p>
                  <span className="font-semibold text-ink">MARCO</span>{" "}
                  <span className="text-muted">Agreed — and revisit after the pilot ships.</span>
                </p>
              </div>
              <div className="mx-5 mb-5 rounded-xl bg-surface p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Action items
                </p>
                <ul className="mt-2.5 space-y-2 text-sm text-ink">
                  <li className="flex items-center gap-2.5">
                    <span className="grid h-4 w-4 place-items-center rounded-[5px] bg-brand text-[10px] text-white">✓</span>
                    Cap enterprise at 50 seats — Marco
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-4 w-4 rounded-[5px] border border-border" />
                    Draft the pilot review doc — Sara
                  </li>
                </ul>
              </div>
              <div className="border-t border-border bg-ink px-5 py-3.5">
                <p className="font-mono text-[11px] text-white/50">
                  <span className="text-brand">ask ›</span> what did we decide about seats?
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* Marquee social proof */}
        <section className="border-y border-border bg-surface py-8">
          <p className="mb-6 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
            Trusted by teams who take notes so no one has to
          </p>
          <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className="flex shrink-0 animate-[marquee_28s_linear_infinite] items-center gap-14 pr-14 text-lg text-muted/70">
              {["◆ Northwind", "Acme Corp", "▲ Vantage", "Lumen & Co", "◎ Beacon", "Fieldnote", "✦ Meridian", "Harborline"].map((n) => (
                <span key={n} className="whitespace-nowrap font-display italic">{n}</span>
              ))}
              {["◆ Northwind", "Acme Corp", "▲ Vantage", "Lumen & Co", "◎ Beacon", "Fieldnote", "✦ Meridian", "Harborline"].map((n) => (
                <span key={`${n}-2`} aria-hidden className="whitespace-nowrap font-display italic">{n}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="product" className="px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                Everything after the call
              </p>
              <h2 className="mt-4 font-display text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                One quiet workspace for
                <span className="italic"> every conversation.</span>
              </h2>
              <p className="mt-5 text-lg text-muted">
                From raw audio to answers — Tacit handles the tedious middle so
                your team keeps the knowledge, not just the recording.
              </p>
            </div>

            <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div key={f.no} className="bg-background p-8 transition-colors hover:bg-surface">
                  <span className="font-display text-2xl italic text-brand">{f.no}</span>
                  <h3 className="mt-3 font-display text-xl font-medium text-ink">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-border bg-surface px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-4xl font-normal tracking-tight text-ink sm:text-5xl">
              Three steps. <span className="italic text-brand">No busywork.</span>
            </h2>
            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <div key={s.k}>
                  <div className="rule" />
                  <div className="mt-5 flex items-baseline gap-3">
                    <span className="font-mono text-sm text-muted">0{i + 1}</span>
                    <h3 className="font-display text-2xl font-medium text-ink">{s.k}</h3>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing CTA */}
        <section id="pricing" className="px-6 py-24">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-[28px] bg-dark-surface px-8 py-16 text-center text-white sm:px-16">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              Free to start
            </p>
            <h2 className="mt-4 font-display text-4xl font-normal tracking-tight sm:text-5xl">
              Never lose a decision in a
              <br className="hidden sm:block" /> recording <span className="italic text-brand">again.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-white/60">
              60 minutes of transcription every month, free forever. Upgrade when
              your team lives inside its meetings.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink
                href="/sign-up"
                size="lg"
                className="bg-brand text-white hover:bg-brand-hover"
              >
                Start free →
              </ButtonLink>
              <ButtonLink
                href="/sign-in"
                size="lg"
                variant="secondary"
                className="border-white/25 text-white hover:border-white hover:bg-white/10"
              >
                Sign in
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo />
              <p className="mt-4 max-w-xs text-sm text-muted">
                Meeting intelligence for teams who&apos;d rather ask than rewatch.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Product</p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink/80">
                <li>Features</li>
                <li>Pricing</li>
                <li>Live demo</li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Company</p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink/80">
                <li>About</li>
                <li>Blog</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Legal</p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink/80">
                <li>Privacy</li>
                <li>Terms</li>
                <li>Security</li>
              </ul>
            </div>
          </div>
          <div className="mt-14 flex flex-col justify-between gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row">
            <span>© {new Date().getFullYear()} Tacit Labs, Inc.</span>
            <span className="font-display italic">Tacit — the unspoken, made searchable.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
