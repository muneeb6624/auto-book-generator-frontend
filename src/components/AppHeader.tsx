import Link from "next/link";
import { BookOpen, LayoutGrid } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--foreground)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
            <BookOpen className="h-5 w-5" aria-hidden />
          </span>
          <span className="hidden sm:inline">Book Studio</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--foreground-muted)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden />
            Books
          </Link>
          <Link
            href="/books/new"
            className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-[var(--accent-foreground)] hover:opacity-95"
          >
            New book
          </Link>
        </nav>
      </div>
    </header>
  );
}
