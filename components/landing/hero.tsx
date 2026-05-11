import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-20 pb-24 sm:pt-28 sm:pb-32">
        <div className="flex flex-col items-center text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-2 shadow-[0_0_8px_hsl(192_91%_60%)]" />
            Open source · Bring your own AI key
          </div>

          <h1
            className="animate-fade-up mt-6 max-w-4xl text-balance text-5xl font-semibold tracking-tight sm:text-7xl"
            style={{ animationDelay: "60ms" }}
          >
            Your inbox,{" "}
            <span className="gradient-text">on autopilot</span>.
          </h1>

          <p
            className="animate-fade-up mt-6 max-w-2xl text-balance text-lg text-muted sm:text-xl"
            style={{ animationDelay: "120ms" }}
          >
            Halo is the AI agent that runs your email. A morning briefing, drafted
            replies in your tone, and rules that act on their own — in any language,
            on every device.
          </p>

          <div
            className="animate-fade-up mt-10 flex flex-col items-center gap-3 sm:flex-row"
            style={{ animationDelay: "180ms" }}
          >
            <Link href="/login">
              <Button size="lg" className="group">
                Start free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <a
              href="https://github.com/justabdulaziz10/hellogoodbye"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" variant="secondary">
                <Github className="h-4 w-4" />
                Star on GitHub
              </Button>
            </a>
          </div>

          <p
            className="animate-fade-up mt-6 text-xs text-muted"
            style={{ animationDelay: "240ms" }}
          >
            Free forever for personal use · No credit card · Self-host or hosted
          </p>
        </div>

        <div
          className="animate-fade-up relative mx-auto mt-16 max-w-4xl"
          style={{ animationDelay: "300ms" }}
        >
          <div className="glass rounded-2xl p-2">
            <BriefingMock />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-12 -bottom-8 h-24 rounded-full bg-accent/30 blur-3xl"
          />
        </div>
      </div>
    </section>
  );
}

function BriefingMock() {
  const items = [
    { tag: "Urgent", from: "Ahmed Al-Rashid", subj: "Investor follow-up — needs reply today", time: "9:12" },
    { tag: "Reply drafted", from: "Sarah Chen", subj: "Re: Thursday demo — 2pm works", time: "8:54" },
    { tag: "Snoozed", from: "GitHub", subj: "3 PRs awaiting review", time: "8:31" },
    { tag: "Archived", from: "Newsletter", subj: "Auto-unsubscribed (60d unopened)", time: "auto" },
  ];
  const tagColor: Record<string, string> = {
    Urgent: "bg-red-500/15 text-red-300 border-red-500/30",
    "Reply drafted": "bg-accent/15 text-violet-200 border-accent/30",
    Snoozed: "bg-amber-500/15 text-amber-200 border-amber-500/30",
    Archived: "bg-surface text-muted border-border",
  };
  return (
    <div className="rounded-xl bg-bg/80 p-6 text-left">
      <div className="mb-5 flex items-center justify-between text-xs text-muted">
        <span>Today · 9:30 AM · Riyadh</span>
        <span className="font-mono">your morning briefing</span>
      </div>
      <h3 className="text-2xl font-semibold tracking-tight">
        4 emails matter today. <span className="text-muted">42 handled for you.</span>
      </h3>
      <ul className="mt-6 space-y-2">
        {items.map((it) => (
          <li
            key={it.subj}
            className="flex items-center gap-4 rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm"
          >
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${tagColor[it.tag]}`}
            >
              {it.tag}
            </span>
            <span className="shrink-0 text-fg/80">{it.from}</span>
            <span className="truncate text-muted">{it.subj}</span>
            <span className="ml-auto shrink-0 font-mono text-[11px] text-muted">{it.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
