import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { sendReply } from "@/lib/gmail";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

interface Body {
  briefingDate: string;
  itemId: string;
  body: string;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { briefingDate, itemId, body } = (await req.json()) as Body;
  if (!briefingDate || !itemId || !body?.trim()) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const briefingRef = adminDb()
    .collection("users")
    .doc(user.uid)
    .collection("briefings")
    .doc(briefingDate);

  const snap = await briefingRef.get();
  if (!snap.exists) return NextResponse.json({ error: "briefing not found" }, { status: 404 });

  const data = snap.data() as { items?: Array<Record<string, string>> };
  const item = data.items?.find((i) => i.id === itemId);
  if (!item) return NextResponse.json({ error: "item not found" }, { status: 404 });

  await sendReply(user.uid, {
    threadId: item.threadId,
    inReplyTo: item.messageIdHeader,
    references: item.references,
    to: item.from,
    subject: item.subject,
    body: body.trim(),
  });

  await briefingRef.update({
    items: (data.items ?? []).map((i) =>
      i.id === itemId ? { ...i, sentAt: Date.now(), draftReply: body.trim() } : i,
    ),
  });

  return NextResponse.json({ ok: true });
}
