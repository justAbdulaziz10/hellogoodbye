import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    desc: "For anyone who just wants their inbox to chill out.",
    cta: { label: "Start free", href: "/login" },
    features: [
      "Daily briefing",
      "10 AI replies / day",
      "1 inbox",
      "Bring your own AI key (optional)",
      "Community support",
    ],
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    cadence: "per month",
    desc: "Unlimited replies, multiple inboxes, hosted AI.",
    cta: { label: "Go Pro", href: "/login?upgrade=1" },
    features: [
      "Everything in Free",
      "Unlimited AI replies",
      "Up to 5 inboxes",
      "Tone training & memory",
      "Rules with actions",
      "Priority support",
    ],
    highlight: true,
  },
  {
    name: "Self-host",
    price: "Free",
    cadence: "MIT licensed",
    desc: "Run the whole thing yourself. We help if you get stuck.",
    cta: { label: "View on GitHub", href: "https://github.com/justabdulaziz10/hellogoodbye" },
    features: [
      "Full open-source codebase",
      "Bring your own keys",
      "Your data stays on your infra",
      "Docker & Vercel deploy guides",
      "Community Discord",
    ],
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-widest text-accent-2">Pricing</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Free forever. <span className="gradient-text">Pro when you’re ready.</span>
          </h2>
          <p className="mt-4 text-lg text-muted">
            Payments via Polar. Works worldwide — including places Stripe doesn’t.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={
                "relative flex flex-col rounded-2xl border p-7 " +
                (p.highlight
                  ? "border-accent/50 bg-surface shadow-[0_30px_80px_-40px_hsl(258_90%_66%/0.4)]"
                  : "border-border bg-surface/40")
              }
            >
              {p.highlight && (
                <span className="absolute -top-3 right-6 rounded-full border border-accent/50 bg-bg px-3 py-1 text-[11px] font-medium text-accent-2">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold tracking-tight">{p.name}</h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-semibold">{p.price}</span>
                <span className="text-sm text-muted">{p.cadence}</span>
              </div>
              <p className="mt-3 text-sm text-muted">{p.desc}</p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-fg/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-2" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <Link href={p.cta.href}>
                  <Button
                    variant={p.highlight ? "primary" : "secondary"}
                    className="w-full"
                  >
                    {p.cta.label}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
