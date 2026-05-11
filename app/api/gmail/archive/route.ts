import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { archiveMessage } from "@/lib/gmail";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

interface Body {
  briefingDate: string;
  itemIds: string[];
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { briefingDate, itemIds } = (await req.json()) as Body;
  if (!briefingDate || !Array.isArray(itemIds) || itemIds.length === 0) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const briefingRef = adminDb()
    .collection("users")
    .doc(user.uid)
    .collection("briefings")
    .doc(briefingDate);

  await Promise.all(itemIds.map((id) => archiveMessage(user.uid, id)));

  const snap = await briefingRef.get();
  if (snap.exists) {
    const data = snap.data() as { items?: Array<Record<string, unknown>> };
    await briefingRef.update({
      items: (data.items ?? []).map((i) =>
        itemIds.includes(i.id as string) ? { ...i, archivedAt: Date.now() } : i,
      ),
    });
  }

  return NextResponse.json({ ok: true, archived: itemIds.length });
}
