import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Nav() {
  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto max-w-6xl px-6 pt-6">
        <nav className="glass flex items-center justify-between rounded-full px-5 py-2.5">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span
              aria-hidden
              className="inline-block h-6 w-6 rounded-full bg-gradient-to-br from-accent to-accent-2 shadow-[0_0_24px_hsl(258_90%_66%/0.5)]"
            />
            Halo
          </Link>
          <div className="hidden gap-6 text-sm text-muted md:flex">
            <a href="#how" className="hover:text-fg transition-colors">How it works</a>
            <a href="#features" className="hover:text-fg transition-colors">Features</a>
            <a href="#pricing" className="hover:text-fg transition-colors">Pricing</a>
            <a
              href="https://github.com/justabdulaziz10/hellogoodbye"
              className="hover:text-fg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/login">
              <Button size="sm">Get Halo</Button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
