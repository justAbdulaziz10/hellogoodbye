"use client";

import { signOut } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  async function handle() {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(firebaseAuth()).catch(() => undefined);
    window.location.href = "/";
  }
  return (
    <Button variant="ghost" size="sm" onClick={handle}>
      Sign out
    </Button>
  );
}
