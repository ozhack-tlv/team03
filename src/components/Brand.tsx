import Link from "next/link";

// Shared <OZ/> HACK look: the top bar with the logo and the terminal prompt.
// Claude can replace this with the team's own branding.

// The wordmark inline in a sentence (keeps "<OZ/> HACK" in order inside Hebrew text)
export function Wordmark() {
  return (
    <bdi dir="ltr" className="font-mono font-bold text-paper">
      <span className="text-mint">&lt;</span>OZ<span className="text-mint">/&gt;</span> HACK
    </bdi>
  );
}

export function Logo() {
  return (
    <Link href="/" className="text-xl font-extrabold tracking-tight">
      <span className="bg-gradient-to-l from-pink-500 to-purple-600 bg-clip-text text-transparent">Reel It</span>{" "}
      <span aria-hidden>✨</span>
    </Link>
  );
}

// The top bar of every page (path is kept for compatibility with older pages)
export function TopBar({ path }: { path?: string }) {
  void path;
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line bg-white/70 px-6 py-4 backdrop-blur">
      <Logo />
      <nav className="flex items-center gap-4 text-sm font-bold text-muted">
        <Link href="/fixes" className="hover:text-mint">
          🛠️ הרילים שלי לתיקון
        </Link>
        <Link href="/" className="hover:text-mint">
          ➕ רילס חדש
        </Link>
      </nav>
    </header>
  );
}

// A "// comment"-style section label, like on ozhack.dev
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-sm tracking-[0.25em] text-mint">
      <span dir="ltr" className="inline-block">
        {"// "}
        {children}
      </span>
    </p>
  );
}
