import type { Book, Chapter } from "./types";

export function outlineGateCleared(status: string | null | undefined): boolean {
  return status === "no_notes_needed";
}

export function canPlanChapters(book: Book): boolean {
  return outlineGateCleared(book.status_outline_notes) && !!(book.outline || "").trim();
}

export function canCompile(book: Book): boolean {
  const st = book.final_review_notes_status;
  const notes = (book.final_review_notes || "").trim();
  if (st === "no_notes_needed") return true;
  if (notes.length > 0) return true;
  return false;
}

export function chapterCanGenerate(ch: Chapter): boolean {
  const st = ch.chapter_notes_status;
  if (!st || st === "no") return false;
  if (st === "no_notes_needed") return true;
  if (st === "yes") return !!(ch.chapter_notes || "").trim();
  return false;
}

export function allChaptersComplete(chapters: Chapter[]): boolean {
  if (!chapters.length) return false;
  return chapters.every((c) => c.status === "complete" && (c.body || "").trim());
}
