# Halo

**The open-source AI inbox agent.** Your email, on autopilot.

> A morning briefing, drafted replies in your tone, and rules that act on their own — in any language, on every device. Free forever for personal use. Self-host or run by us.

---

## Why Halo

Email is the one thing 2.5 billion adults open every single day, on the same two platforms (Gmail + Outlook). Existing inbox tools either redesign the UI (Superhuman) or stop at AI suggestions (Shortwave). Halo is different:

- **It acts.** Halo doesn't just suggest — it drafts, sends, archives, and unsubscribes based on rules you set once.
- **It's open.** Self-host the whole thing with your own AI key, or pay us $9/mo to host it for you. The code is MIT-licensed.
- **It's worldwide.** Built for Gmail + Outlook, in 30+ languages including Arabic dialects. Polar handles payments globally — including regions Stripe doesn't.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) | Fast, edge-ready, great DX |
| Hosting | Vercel | Zero-config deploys, global edge |
| Auth | Firebase Auth | Free tier, Google sign-in built in |
| DB | Firestore | Free tier, real-time, scales |
| Payments | Polar | Works worldwide, no Stripe |
| AI | Anthropic (Claude) | Best-in-class for tone and reasoning |
| Styling | Tailwind CSS | Tiny output, fast iteration |
| CI/CD | GitHub Actions → Vercel | Typecheck + lint + build on every PR |

## Local development

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env.local
# Fill in Firebase + Polar + Anthropic values

# 3. Run
npm run dev
```

Open <http://localhost:3000>.

## Required services (all have free tiers)

1. **Firebase** — create a project at <https://console.firebase.google.com>. Enable Authentication (Google provider) and Firestore. Copy the web config into `NEXT_PUBLIC_FIREBASE_*` vars. Generate a service-account JSON and paste the entire JSON into `FIREBASE_SERVICE_ACCOUNT_JSON` as a single-line string.
2. **Polar** — sign up at <https://polar.sh>. Create a "Halo Pro" subscription product. Copy the access token, webhook secret, and product ID into the matching env vars.
3. **Anthropic** — get a key at <https://console.anthropic.com> for hosted AI features (or let users bring their own).

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import on Vercel — it auto-detects Next.js.
3. Paste the same env vars from `.env.example` into the Vercel project.
4. Set the Polar webhook URL to `https://<your-domain>/api/polar/webhook`.

## Roadmap

- [x] Landing page + auth + Polar checkout scaffold
- [ ] Gmail OAuth + read access
- [ ] Daily briefing generator (Claude)
- [ ] Reply drafting in user's tone
- [ ] Rules engine ("if X then Y")
- [ ] Outlook support
- [ ] Mobile (PWA → native)
- [ ] Self-host one-click guide

## License

MIT. Use it, fork it, sell hosted versions. Just keep the copyright.
