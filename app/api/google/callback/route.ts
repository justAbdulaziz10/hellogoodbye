import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { oauthClient } from "@/lib/google-oauth";
import { adminDb } from "@/lib/firebase/admin";
import { encrypt } from "@/lib/crypto";
import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login", appUrl));
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(new URL(`/app?gmail=denied`, appUrl));
  }

  const store = await cookies();
  const expectedState = store.get("halo_oauth_state")?.value;
  store.delete("halo_oauth_state");

  if (!code || !state || state !== expectedState) {
    return NextResponse.redirect(new URL(`/app?gmail=error`, appUrl));
  }

  const client = oauthClient();
  const { tokens } = await client.getToken(code);

  if (!tokens.refresh_token) {
    return NextResponse.redirect(new URL(`/app?gmail=no_refresh`, appUrl));
  }

  await adminDb()
    .collection("users")
    .doc(user.uid)
    .set(
      {
        email: user.email,
        gmail: {
          connected: true,
          refreshTokenCiphertext: encrypt(tokens.refresh_token),
          scope: tokens.scope ?? null,
          connectedAt: Date.now(),
        },
        updatedAt: Date.now(),
      },
      { merge: true },
    );

  // Kick off tone training in the background so the first briefing already
  // sounds like the user. We do not await — the redirect should be instant,
  // and the briefing endpoint will use whatever profile exists at that moment.
  void (async () => {
    try {
      const { trainTone } = await import("@/lib/tone");
      await trainTone(user.uid);
    } catch {
      // Non-fatal: briefing still works without a tone profile.
    }
  })();

  return NextResponse.redirect(new URL(`/app?gmail=connected`, appUrl));
}
