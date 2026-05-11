import { NextResponse, type NextRequest } from "next/server";
import { polar, POLAR_PRODUCT_ID_PRO } from "@/lib/polar";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!POLAR_PRODUCT_ID_PRO) {
    return NextResponse.json({ error: "Pro product not configured" }, { status: 500 });
  }

  const { userId, email } = (await req.json()) as { userId?: string; email?: string };
  if (!userId || !email) {
    return NextResponse.json({ error: "userId and email required" }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const checkout = await polar().checkouts.create({
    productId: POLAR_PRODUCT_ID_PRO,
    successUrl: `${appUrl}/app?upgraded=1`,
    customerEmail: email,
    metadata: { userId },
  });

  return NextResponse.json({ url: checkout.url });
}
