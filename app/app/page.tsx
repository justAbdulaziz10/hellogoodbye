import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { adminDb } from "@/lib/firebase/admin";
import { Briefing } from "@/components/app/briefing";
import { SignOutButton } from "@/components/app/sign-out";

export const dynamic = "force-dynamic";

export default async function AppHome({
  searchParams,
}: {
  searchParams: Promise<{ gmail?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const userDoc = await adminDb().collection("users").doc(user.uid).get();
  const gmailConnected = Boolean(userDoc.data()?.gmail?.connected);
  const params = await searchParams;

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden
            className="inline-block h-6 w-6 rounded-full bg-gradient-to-br from-accent to-accent-2"
          />
          Halo
        </Link>
        <SignOutButton />
      </div>

      <div className="mt-10">
        <h1 className="text-3xl font-semibold tracking-tight">Your briefing</h1>
        <p className="mt-1 text-sm text-muted">{user.email}</p>
      </div>

      {params.gmail === "connected" && (
        <p className="mt-6 rounded-lg border border-accent-2/30 bg-accent-2/10 px-4 py-3 text-sm text-accent-2">
          Gmail connected. Generating your first briefing…
        </p>
      )}

      {!gmailConnected ? (
        <ConnectGmail />
      ) : (
        <Briefing />
      )}
    </main>
  );
}

function ConnectGmail() {
  return (
    <div className="glass mt-10 rounded-2xl p-8 text-center">
      <p className="text-sm uppercase tracking-widest text-accent-2">Step 1 of 1</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight">Connect your Gmail</h2>
      <p className="mt-2 text-sm text-muted">
        Halo needs read + reply access to handle your inbox. Revoke any time from your
        Google account.
      </p>
      <a
        href="/api/google/connect"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg hover:bg-fg/90"
      >
        Connect Gmail
      </a>
    </div>
  );
}
