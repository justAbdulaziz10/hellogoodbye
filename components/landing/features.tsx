import { Inbox, Sparkles, Globe, Lock, Zap, GitBranch } from "lucide-react";

const features = [
  {
    icon: Inbox,
    title: "One-screen briefing",
    body: "Every morning, the 5 emails that actually matter — drafted replies waiting in your tone.",
  },
  {
    icon: Sparkles,
    title: "Rules that just act",
    body: "“Unsubscribe me from anything I haven’t opened in 60 days.” Done — forever.",
  },
  {
    icon: Globe,
    title: "Every language, every dialect",
    body: "Reads and replies in 30+ languages. Arabic dialects, not just MSA.",
  },
  {
    icon: Lock,
    title: "Your data, your keys",
    body: "End-to-end encrypted. Bring your own Anthropic key, or use ours. Never trained on.",
  },
  {
    icon: Zap,
    title: "Voice anywhere",
    body: "“Reply to Sarah, Thursday at 2 works.” From phone, watch, car, browser.",
  },
  {
    icon: GitBranch,
    title: "Open source",
    body: "MIT licensed. Self-host the whole thing, or let us run it for $9/mo.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-widest text-accent-2">What Halo does</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Email that runs itself,{" "}
            <span className="gradient-text">in your voice</span>.
          </h2>
          <p className="mt-4 text-lg text-muted">
            Six things you set up once. Then your inbox stops being a job.
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="group bg-bg p-7 transition-colors hover:bg-surface">
              <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-accent-2 transition-colors group-hover:text-fg">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
