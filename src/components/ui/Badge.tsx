type Tone = "neutral" | "success" | "warning" | "accent" | "muted";

const tones: Record<Tone, string> = {
  neutral: "bg-[var(--muted)] text-[var(--foreground)]",
  success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100",
  warning: "bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-100",
  accent: "bg-[var(--accent)]/15 text-[var(--accent-ink)]",
  muted: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
};

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
