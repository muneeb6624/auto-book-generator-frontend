"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ApiError, booksApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

export default function NewBookPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const t = title.trim();
    if (!t) {
      setError("Title is required.");
      return;
    }
    setBusy(true);
    try {
      const book = await booksApi.create({
        title: t,
        notes_on_outline_before: brief.trim() || null,
      });
      router.push(`/books/${book.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create book");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[var(--foreground)]">New book</h1>
      <p className="mt-2 text-sm text-[var(--foreground-muted)]">
        You can edit the editorial brief later on the book page before generating the outline.
      </p>

      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <CardTitle>Details</CardTitle>
            <CardDescription>Title is required. Brief is optional here but needed before outline generation.</CardDescription>
          </div>
          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900" role="alert">
              {error}
            </p>
          ) : null}
          <Input label="Title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Textarea
            label="Initial editorial brief (optional)"
            name="brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            rows={5}
            placeholder="Optional — you can add this on the book workspace instead."
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              Create book
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => router.push("/")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
