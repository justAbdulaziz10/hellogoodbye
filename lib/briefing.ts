import type Anthropic from "@anthropic-ai/sdk";
import { claude, HALO_MODEL } from "@/lib/claude";
import type { InboxMessage } from "@/lib/gmail";
import type { ToneProfile } from "@/lib/tone";

export type Priority = "urgent" | "reply" | "fyi" | "noise";

export interface BriefingItem {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  priority: Priority;
  reason: string;
  draftReply: string | null;
  messageIdHeader: string;
  references: string;
}

export interface Briefing {
  generatedAt: number;
  summary: string;
  items: BriefingItem[];
  noiseCount: number;
}

const SYSTEM_BASE = `You are Halo, an AI inbox agent. You receive a list of recent emails and produce a one-screen morning briefing.

Output STRICT JSON only — no prose, no markdown — matching this TypeScript type:

type Out = {
  summary: string; // one sentence summarizing the morning, max 18 words
  items: Array<{
    id: string;
    priority: "urgent" | "reply" | "fyi" | "noise";
    reason: string; // why it has this priority, max 14 words
    draftReply: string | null; // only for priority "urgent" or "reply"; null otherwise.
  }>;
};

Rules:
- "urgent": time-sensitive, needs human action today.
- "reply": expects a reply but not urgent.
- "fyi": informational, no action.
- "noise": newsletter, automated, marketing — should be archived.
- For "noise" and "fyi", set draftReply to null.
- Be ruthless. Most newsletter-y mail is noise.
- Drafted replies must be plain text and sound exactly like the user (see tone profile if provided).`;

function toneSection(tone: ToneProfile | null): string {
  if (!tone) return "";
  return `\n\nUser tone profile (match this exactly):
- Voice: ${tone.summary}
- Language: ${tone.language}
- Sign-off: ${tone.signoff}
- Habits: ${tone.preferences.join("; ")}
${tone.signatures.length ? `- Recurring phrases: ${tone.signatures.join("; ")}` : ""}`;
}

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Claude did not return JSON.");
  return text.slice(start, end + 1);
}

export async function generateBriefing(
  messages: InboxMessage[],
  tone: ToneProfile | null,
): Promise<Briefing> {
  if (messages.length === 0) {
    return {
      generatedAt: Date.now(),
      summary: "Inbox zero. Nothing waiting on you.",
      items: [],
      noiseCount: 0,
    };
  }

  const compact = messages.map((m) => ({
    id: m.id,
    from: m.from,
    subject: m.subject,
    snippet: m.snippet.slice(0, 400),
  }));

  const response = await claude().messages.create({
    model: HALO_MODEL,
    max_tokens: 2048,
    system: SYSTEM_BASE + toneSection(tone),
    messages: [
      {
        role: "user",
        content: `Today's inbox (JSON):\n${JSON.stringify(compact)}\n\nReturn the briefing JSON now.`,
      },
    ],
  });

  const text = response.content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  const parsed = JSON.parse(extractJson(text)) as {
    summary: string;
    items: Array<{
      id: string;
      priority: Priority;
      reason: string;
      draftReply: string | null;
    }>;
  };

  const byId = new Map(messages.map((m) => [m.id, m]));
  const items: BriefingItem[] = parsed.items
    .map((it) => {
      const m = byId.get(it.id);
      if (!m) return null;
      return {
        id: it.id,
        threadId: m.threadId,
        from: m.from,
        to: m.to,
        subject: m.subject,
        priority: it.priority,
        reason: it.reason,
        draftReply: it.draftReply,
        messageIdHeader: m.messageIdHeader,
        references: m.references,
      } satisfies BriefingItem;
    })
    .filter((x): x is BriefingItem => x !== null);

  const noiseCount = items.filter((i) => i.priority === "noise").length;

  return { generatedAt: Date.now(), summary: parsed.summary, items, noiseCount };
}
