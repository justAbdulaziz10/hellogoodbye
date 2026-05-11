"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";

export default function AppHome() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth(), (u) => {
      setUser(u);
      setReady(true);
      if (!u) window.location.href = "/login";
    });
    return () => unsub();
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center text-muted">
        Loading…
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Your briefing</h1>
        <Button variant="ghost" size="sm" onClick={() => signOut(firebaseAuth())}>
          Sign out
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted">
        Signed in as {user?.email}. The agent runtime is the next milestone — for now,
        this dashboard confirms auth and the Polar checkout works end-to-end.
      </p>

      <div className="mt-10 glass rounded-2xl p-8 text-center">
        <p className="text-sm uppercase tracking-widest text-accent-2">Coming up</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight">
          Gmail connection · briefing engine · rules
        </h2>
        <p className="mt-3 text-sm text-muted">
          Track progress on <a className="underline" href="https://github.com/justabdulaziz10/hellogoodbye">GitHub</a>.
        </p>
      </div>
    </main>
  );
}
