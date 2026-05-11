"use client";

import { useState } from "react";
import Link from "next/link";
import { signInWithPopup } from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const result = await signInWithPopup(firebaseAuth(), googleProvider);
      const idToken = await result.user.getIdToken();

      const resp = await fetch("/api/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Session failed");
      }
      window.location.href = "/app";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="glass w-full max-w-md rounded-2xl p-8">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden
            className="inline-block h-6 w-6 rounded-full bg-gradient-to-br from-accent to-accent-2"
          />
          Halo
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">Welcome in.</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in with Google. After that, you’ll grant Halo access to your inbox.
        </p>

        <Button onClick={signIn} disabled={busy} size="lg" className="mt-8 w-full">
          {busy ? "Opening Google…" : "Continue with Google"}
        </Button>

        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

        <p className="mt-8 text-xs text-muted">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline hover:text-fg">terms</Link>{" "}and{" "}
          <Link href="/privacy" className="underline hover:text-fg">privacy policy</Link>.
        </p>
      </div>
    </main>
  );
}
