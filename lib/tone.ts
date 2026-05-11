import type Anthropic from "@anthropic-ai/sdk";
import { claude, HALO_MODEL } from "@/lib/claude";
import { adminDb } from "@/lib/firebase/admin";
import { fetchSentSamples, type SentSample } from "@/lib/gmail";

export interface ToneProfile {
  summary: string;
  signoff: string;
  signatures: string[];
  preferences: string[];
  language: string;
  generatedAt: number;
}

const SYSTEM = `You analyze a user's recent sent emails and produce a concise style profile so an AI can draft replies that sound exactly like them.

Return STRICT JSON only:
{
  "summary": string,        // 1-2 sentences describing their voice (tone, formality, length tendency)
  "signoff": string,        // their typical closing (e.g. "Best,\\nAhmed" or "—A")
  "signatures": string[],   // recurring phrases / openings they use (max 5, short)
  "preferences": string[],  // habits to imitate (max 6, e.g. "uses lowercase", "short paragraphs", "uses emojis sparingly")
  "language": string        // primary language code: en, ar, es, etc.
}`;

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Claude did not return JSON.");
  return text.slice(start, end + 1);
}

export async function trainTone(uid: string): Promise<ToneProfile | null> {
  const samples = await fetchSentSamples(uid, 25);
  if (samples.length < 3) return null;

  const compact = samples.map((s: SentSample) => ({
    subject: s.subject,
    body: s.body.slice(0, 1200),
  }));

  const response = await claude().messages.create({
    model: HALO_MODEL,
    max_tokens: 1024,
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Analyze these ${compact.length} sent emails and return the JSON profile.\n\n${JSON.stringify(compact)}`,
      },
    ],
  });

  const text = response.content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  const parsed = JSON.parse(extractJson(text)) as Omit<ToneProfile, "generatedAt">;
  const profile: ToneProfile = { ...parsed, generatedAt: Date.now() };

  await adminDb()
    .collection("users")
    .doc(uid)
    .set({ tone: profile, updatedAt: Date.now() }, { merge: true });

  return profile;
}

export async function getToneProfile(uid: string): Promise<ToneProfile | null> {
  const snap = await adminDb().collection("users").doc(uid).get();
  return (snap.data()?.tone as ToneProfile | undefined) ?? null;
}
