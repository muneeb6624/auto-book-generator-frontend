"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  Download,
  Layers,
  Loader2,
  PenLine,
  Sparkles,
  Unlock,
} from "lucide-react";
import { ApiError, booksApi, chaptersApi } from "@/lib/api";
import {
  allChaptersComplete,
  canCompile,
  canPlanChapters,
  chapterCanGenerate,
  outlineGateCleared,
} from "@/lib/gates";
import type { Book, Chapter, TriStatus } from "@/lib/types";
import { TriSelect } from "@/components/TriSelect";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";

function Alert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}

export function BookWorkspace({ bookId }: { bookId: string }) {
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [notesBefore, setNotesBefore] = useState("");
  const [notesAfter, setNotesAfter] = useState("");
  const [outlineTri, setOutlineTri] = useState<TriStatus | "">("");
  const [finalNotes, setFinalNotes] = useState("");
  const [finalTri, setFinalTri] = useState<TriStatus | "">("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const [b, ch] = await Promise.all([booksApi.get(bookId), booksApi.listChapters(bookId)]);
      setBook(b);
      setChapters(ch);
      setNotesBefore(b.notes_on_outline_before || "");
      setNotesAfter(b.notes_on_outline_after || "");
      setOutlineTri((b.status_outline_notes as TriStatus) || "");
      setFinalNotes(b.final_review_notes || "");
      setFinalTri((b.final_review_notes_status as TriStatus) || "");
    } catch (e) {
      setBook(null);
      setError(e instanceof ApiError ? e.message : "Could not load book");
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Request failed");
    } finally {
      setBusy(null);
    }
  }

  async function saveNotesBefore() {
    await run("save", async () => {
      await booksApi.patch(bookId, { notes_on_outline_before: notesBefore.trim() || null });
    });
  }

  async function generateOutline() {
    await run("outline", async () => {
      await booksApi.generateOutline(bookId);
    });
  }

  async function submitOutlineReview() {
    if (!outlineTri) {
      setError("Choose outline review status (yes / no / no notes needed).");
      return;
    }
    await run("review", async () => {
      await booksApi.patchOutlineReview(bookId, {
        status_outline_notes: outlineTri,
        notes_on_outline_after: notesAfter.trim() || null,
      });
    });
  }

  async function planChapters() {
    await run("plan", async () => {
      await booksApi.planChapters(bookId);
    });
  }

  async function unlockAll() {
    await run("unlock", async () => {
      await booksApi.unlockAll(bookId);
    });
  }

  async function saveFinal() {
    if (!finalTri) {
      setError("Choose final review status.");
      return;
    }
    await run("final", async () => {
      await booksApi.patchFinal(bookId, {
        final_review_notes_status: finalTri,
        final_review_notes: finalNotes.trim() || null,
      });
    });
  }

  async function downloadCompile(format: "txt" | "docx") {
    setBusy("compile");
    setError(null);
    try {
      const { blob, filename } = await booksApi.compile(bookId, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || `book.${format === "docx" ? "docx" : "txt"}`;
      a.click();
      URL.revokeObjectURL(url);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Compile failed");
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-[var(--foreground-muted)]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" aria-hidden />
        <p className="text-sm">Loading workspace…</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <Alert message={error || "Book not found"} />
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-[var(--accent-ink)] hover:underline">
          ← Back to books
        </Link>
      </div>
    );
  }

  const hasNotesBefore = !!(book.notes_on_outline_before || "").trim();
  const planOk = canPlanChapters(book);
  const compileOk = canCompile(book) && allChaptersComplete(chapters);

  return (
    <div className="pb-20">
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All books
          </Link>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {book.title}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="accent">Outline: {book.outline_status.replace(/_/g, " ")}</Badge>
            <Badge tone="neutral">Output: {book.book_output_status.replace(/_/g, " ")}</Badge>
          </div>
        </div>

        <Alert message={error} />

        {/* 1 — Brief & outline prep */}
        <Card>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--foreground)]">
              <PenLine className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <CardTitle>Editor brief</CardTitle>
                <CardDescription>
                  Required before generating an outline. Save, then run generation (calls Gemini on the API server).
                </CardDescription>
              </div>
              <Textarea
                label="Notes before outline"
                value={notesBefore}
                onChange={(e) => setNotesBefore(e.target.value)}
                rows={6}
                placeholder="Audience, tone, structure goals, must-cover topics…"
              />
              <Button
                variant="secondary"
                disabled={!!busy}
                onClick={() => void saveNotesBefore()}
              >
                {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save brief
              </Button>
            </div>
          </div>
        </Card>

        {/* 2 — Generate outline */}
        <Card>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-[var(--accent-ink)]">
              <Sparkles className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <CardTitle>Outline</CardTitle>
                <CardDescription>
                  {!hasNotesBefore ? "Save a non-empty brief above first." : "Generate, then set review status."}
                </CardDescription>
              </div>
              <Button
                disabled={!hasNotesBefore || !!busy}
                onClick={() => void generateOutline()}
              >
                {busy === "outline" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Generate outline
              </Button>
              {(book.outline || "").trim() ? (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--input-bg)] p-4">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--foreground-muted)]">
                    Current outline
                  </p>
                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--foreground)]">
                    {book.outline}
                  </pre>
                </div>
              ) : null}

              {(book.outline || "").trim() ? (
                <div className="space-y-4 border-t border-[var(--border)] pt-6">
                  <p className="text-sm font-medium text-[var(--foreground)]">Outline review gate</p>
                  <TriSelect value={outlineTri} onChange={setOutlineTri} name="Outline review" />
                  <Textarea
                    label="Feedback on outline (optional)"
                    value={notesAfter}
                    onChange={(e) => setNotesAfter(e.target.value)}
                    rows={4}
                  />
                  <Button variant="secondary" disabled={!!busy} onClick={() => void submitOutlineReview()}>
                    {busy === "review" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Submit outline review
                  </Button>
                  {!outlineGateCleared(book.status_outline_notes) ? (
                    <p className="text-xs text-[var(--foreground-muted)]">
                      Set status to <strong>No notes needed</strong> to unlock chapter planning.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </Card>

        {/* 3 — Chapters */}
        <Card>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--foreground)]">
              <Layers className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>Chapters</CardTitle>
                  <CardDescription>
                    Plan creates rows from the outline. Each chapter needs a note status before generation.
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" disabled={!chapters.length || !!busy} onClick={() => void unlockAll()}>
                  {busy === "unlock" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlock className="h-4 w-4" />}
                  Unlock all (demo)
                </Button>
              </div>
              <Button disabled={!planOk || !!busy} onClick={() => void planChapters()}>
                {busy === "plan" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Plan chapters from outline
              </Button>
              {!planOk && (book.outline || "").trim() ? (
                <p className="text-xs text-[var(--foreground-muted)]">Outline gate must be “no notes needed” first.</p>
              ) : null}

              {chapters.length ? (
                <ul className="space-y-4">
                  {chapters.map((ch) => (
                    <ChapterRow
                      key={ch.id}
                      chapter={ch}
                      busy={!!busy}
                      onSaved={load}
                      onError={setError}
                      onBusy={setBusy}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--foreground-muted)]">No chapters yet. Plan when the outline is approved.</p>
              )}
            </div>
          </div>
        </Card>

        {/* 4 — Final review & compile */}
        <Card>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--foreground)]">
              <BookMarked className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <CardTitle>Final review & compile</CardTitle>
                <CardDescription>
                  Compile needs final review cleared (or notes entered) and every chapter complete with body.
                </CardDescription>
              </div>
              <TriSelect value={finalTri} onChange={setFinalTri} name="Final review" />
              <Textarea
                label="Final review notes"
                value={finalNotes}
                onChange={(e) => setFinalNotes(e.target.value)}
                rows={4}
              />
              <Button variant="secondary" disabled={!!busy} onClick={() => void saveFinal()}>
                {busy === "final" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save final review
              </Button>

              <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-6">
                <Button
                  variant="secondary"
                  disabled={!compileOk || !!busy}
                  onClick={() => void downloadCompile("txt")}
                >
                  <Download className="h-4 w-4" aria-hidden />
                  Download .txt
                </Button>
                <Button
                  variant="secondary"
                  disabled={!compileOk || !!busy}
                  onClick={() => void downloadCompile("docx")}
                >
                  <Download className="h-4 w-4" aria-hidden />
                  Download .docx
                </Button>
              </div>
              {!compileOk ? (
                <p className="text-xs text-[var(--foreground-muted)]">
                  {!canCompile(book)
                    ? "Set final review to no notes needed, or add final review notes."
                    : !allChaptersComplete(chapters)
                      ? "Finish generating all chapters first."
                      : null}
                </p>
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function ChapterRow({
  chapter: ch,
  busy,
  onSaved,
  onError,
  onBusy,
}: {
  chapter: Chapter;
  busy: boolean;
  onSaved: () => Promise<void>;
  onError: (s: string | null) => void;
  onBusy: (s: string | null) => void;
}) {
  const [notes, setNotes] = useState(ch.chapter_notes || "");
  const [tri, setTri] = useState<TriStatus | "">((ch.chapter_notes_status as TriStatus) || "");

  useEffect(() => {
    setNotes(ch.chapter_notes || "");
    setTri((ch.chapter_notes_status as TriStatus) || "");
  }, [ch.chapter_notes, ch.chapter_notes_status]);

  async function saveChapter() {
    if (!tri) {
      onError("Pick a chapter note status.");
      return;
    }
    onBusy("ch-" + ch.id);
    onError(null);
    try {
      await chaptersApi.patchNotes(ch.id, {
        chapter_notes: notes.trim() || null,
        chapter_notes_status: tri,
      });
      await onSaved();
    } catch (e) {
      onError(e instanceof ApiError ? e.message : "Save failed");
    } finally {
      onBusy(null);
    }
  }

  async function gen() {
    onBusy("gen-" + ch.id);
    onError(null);
    try {
      await chaptersApi.generate(ch.id);
      await onSaved();
    } catch (e) {
      onError(e instanceof ApiError ? e.message : "Generation failed");
    } finally {
      onBusy(null);
    }
  }

  const canGen = chapterCanGenerate(ch);

  return (
    <li className="rounded-lg border border-[var(--border)] bg-[var(--input-bg)] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-medium text-[var(--foreground)]">
          <span className="text-[var(--foreground-muted)]">#{ch.chapter_index}</span> {ch.title}
        </p>
        <Badge tone={ch.status === "complete" ? "success" : "warning"}>{ch.status}</Badge>
      </div>
      <div className="mt-3 space-y-3">
        <TriSelect value={tri} onChange={setTri} name={`Chapter ${ch.chapter_index} notes`} disabled={busy} />
        <Textarea
          label="Chapter notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          disabled={busy}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => void saveChapter()}>
            Save chapter gate
          </Button>
          <Button size="sm" disabled={!canGen || busy} onClick={() => void gen()}>
            Generate body
          </Button>
        </div>
        {(ch.summary || "").trim() ? (
          <p className="text-xs text-[var(--foreground-muted)]">
            <span className="font-medium text-[var(--foreground)]">Summary: </span>
            {(ch.summary || "").slice(0, 220)}
            {(ch.summary || "").length > 220 ? "…" : ""}
          </p>
        ) : null}
      </div>
    </li>
  );
}

