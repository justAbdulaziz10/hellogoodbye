import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const secret = process.env.POLAR_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "webhook secret not configured" }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("polar-signature") ?? req.headers.get("webhook-signature");

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    type: string;
    data?: { customer?: { email?: string; metadata?: Record<string, string> } };
  };

  const email = event.data?.customer?.email;
  const userId = event.data?.customer?.metadata?.userId;

  if (!email && !userId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const db = adminDb();
  const ref = userId
    ? db.collection("users").doc(userId)
    : db.collection("users").where("email", "==", email).limit(1);

  switch (event.type) {
    case "subscription.created":
    case "subscription.updated":
    case "subscription.active": {
      if (userId) {
        await (ref as FirebaseFirestore.DocumentReference).set(
          { plan: "pro", updatedAt: Date.now() },
          { merge: true },
        );
      }
      break;
    }
    case "subscription.canceled":
    case "subscription.revoked": {
      if (userId) {
        await (ref as FirebaseFirestore.DocumentReference).set(
          { plan: "free", updatedAt: Date.now() },
          { merge: true },
        );
      }
      break;
    }
  }

  return NextResponse.json({ ok: true });
}
