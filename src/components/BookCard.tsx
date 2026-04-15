import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import type { BookListItem } from "@/lib/types";
import { Badge } from "./ui/Badge";

function outlineTone(s: string): "neutral" | "success" | "warning" | "accent" {
  if (s === "approved") return "success";
  if (s === "waiting_review") return "warning";
  return "neutral";
}

function outputTone(s: string): "neutral" | "success" | "accent" | "muted" {
  if (s === "compiled") return "success";
  return "muted";
}

export function BookCard({ book }: { book: BookListItem }) {
  const updated = new Date(book.updated_at).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <Link
      href={`/books/${book.id}`}
      className="group flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--accent)]/40 hover:shadow-md"
    >
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--accent-ink)]">
          {book.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge tone={outlineTone(book.outline_status)}>{book.outline_status.replace(/_/g, " ")}</Badge>
          <Badge tone={outputTone(book.book_output_status)}>{book.book_output_status.replace(/_/g, " ")}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--foreground-muted)]">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {updated}
          </span>
        </div>
      </div>
      <ChevronRight
        className="h-5 w-5 shrink-0 text-[var(--foreground-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
        aria-hidden
      />
    </Link>
  );
}
