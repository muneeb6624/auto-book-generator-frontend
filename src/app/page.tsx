"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookMarked, Loader2 } from "lucide-react";
import { booksApi } from "@/lib/api";
import { BookCard } from "@/components/BookCard";

export default function HomePage() {
  const [books, setBooks] = useState<Awaited<ReturnType<typeof booksApi.list>>>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await booksApi.list();
        setBooks(data);
        setLoadError(null);
      } catch {
        setLoadError(
          "Could not reach the API. Check NEXT_PUBLIC_API_URL and NEXT_PUBLIC_API_PREFIX in frontend/.env.local."
        );
      } finally {
        setLoading(false);
      }
    }
    void loadBooks();
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--foreground)]">Your books</h1>
          <p className="mt-2 max-w-xl text-[var(--foreground-muted)]">
            Create a title and brief, generate an outline with Gemini, walk chapters through the editor gates, then
            compile to text or Word.
          </p>
        </div>
        <Link
          href="/books/new"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-foreground)] transition hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:self-start"
        >
          New book
        </Link>
      </div>

      {loading ? (
        <div className="mt-10 inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--foreground-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Loading books...
        </div>
      ) : null}

      {!loading && loadError ? (
        <div
          className="mt-10 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="alert"
        >
          {loadError}
        </div>
      ) : null}

      {!loading && !loadError && books.length === 0 ? (
        <div className="mt-16 flex flex-col items-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--muted)] text-[var(--foreground-muted)]">
            <BookMarked className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 font-display text-lg font-semibold text-[var(--foreground)]">No books yet</p>
          <p className="mt-1 max-w-sm text-sm text-[var(--foreground-muted)]">
            Start with a working title and a short editorial brief. You can refine everything later.
          </p>
          <Link
            href="/books/new"
            className="mt-6 text-sm font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
          >
            Create your first book →
          </Link>
        </div>
      ) : null}

      {!loading && !loadError && books.length > 0 ? (
        <ul className="mt-10 space-y-3">
          {books.map((b) => (
            <li key={b.id}>
              <BookCard book={b} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

