const steps = [
  {
    n: "01",
    title: "Connect your inbox",
    body: "Sign in with Google or Microsoft. We ask for the minimum scopes to read and reply on your behalf.",
  },
  {
    n: "02",
    title: "Teach Halo your tone",
    body: "It studies your sent folder for 60 seconds. From then on, drafts sound like you — not like AI.",
  },
  {
    n: "03",
    title: "Set rules once. Forever.",
    body: "“Always reply to recruiters with my Calendly.” “Summarize newsletters once a week.” It just happens.",
  },
];

export function How() {
  return (
    <section id="how" className="relative">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-widest text-accent-2">How it works</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Set it up in <span className="gradient-text">three minutes</span>.
          </h2>
        </div>
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.n}
              className="relative rounded-2xl border border-border bg-surface/40 p-7"
            >
              <span className="font-mono text-sm text-accent-2">{s.n}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
