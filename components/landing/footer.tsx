export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span
            aria-hidden
            className="inline-block h-5 w-5 rounded-full bg-gradient-to-br from-accent to-accent-2"
          />
          <span className="font-medium text-fg">Halo</span>
          <span>· open source, worldwide.</span>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <a
            href="https://github.com/justabdulaziz10/hellogoodbye"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-fg"
          >
            GitHub
          </a>
          <a href="#pricing" className="hover:text-fg">
            Pricing
          </a>
          <a href="/privacy" className="hover:text-fg">
            Privacy
          </a>
          <a href="/terms" className="hover:text-fg">
            Terms
          </a>
        </div>
      </div>
    </footer>
  );
}
