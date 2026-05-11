import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { fetchRecentMessages } from "@/lib/gmail";
import { generateBriefing } from "@/lib/briefing";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const messages = await fetchRecentMessages(user.uid, 25);
    const briefing = await generateBriefing(messages);

    await adminDb()
      .collection("users")
      .doc(user.uid)
      .collection("briefings")
      .doc(new Date().toISOString().slice(0, 10))
      .set(briefing);

    return NextResponse.json(briefing);
  } catch (e) {
    const message = e instanceof Error ? e.message : "briefing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
