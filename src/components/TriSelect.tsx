"use client";

import type { TriStatus } from "@/lib/types";

const OPTIONS: { value: TriStatus; label: string; hint: string }[] = [
  { value: "yes", label: "Yes — needs input", hint: "Waiting on notes or review" },
  { value: "no", label: "No — pause", hint: "Pipeline pauses until changed" },
  { value: "no_notes_needed", label: "No notes needed", hint: "Proceed to next phase" },
];

type Props = {
  value: TriStatus | "" | null | undefined;
  onChange: (v: TriStatus) => void;
  disabled?: boolean;
  name?: string;
};

export function TriSelect({ value, onChange, disabled, name }: Props) {
  const v = value || "";
  return (
    <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label={name}>
      {OPTIONS.map((opt) => {
        const selected = v === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
              selected
                ? "border-[var(--accent)] bg-[var(--accent)]/10 ring-1 ring-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--input-bg)] hover:border-[var(--accent)]/50"
            }`}
          >
            <span className="font-medium text-[var(--foreground)]">{opt.label}</span>
            <span className="mt-0.5 block text-xs text-[var(--foreground-muted)]">{opt.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
