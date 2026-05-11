import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { fetchRecentMessages } from "@/lib/gmail";
import { generateBriefing, type Briefing } from "@/lib/briefing";
import { getToneProfile } from "@/lib/tone";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const force = new URL(req.url).searchParams.get("force") === "1";
  const docRef = adminDb()
    .collection("users")
    .doc(user.uid)
    .collection("briefings")
    .doc(todayKey());

  if (!force) {
    const cached = await docRef.get();
    if (cached.exists) {
      return NextResponse.json(cached.data() as Briefing);
    }
  }

  try {
    const [messages, tone] = await Promise.all([
      fetchRecentMessages(user.uid, 25),
      getToneProfile(user.uid),
    ]);
    const briefing = await generateBriefing(messages, tone);
    await docRef.set(briefing);
    return NextResponse.json(briefing);
  } catch (e) {
    const message = e instanceof Error ? e.message : "briefing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
