import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string };

export function Textarea({ label, id, className = "", rows = 5, ...rest }: Props) {
  const tid = id ?? rest.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={tid} className="block text-sm font-medium text-[var(--foreground)]">
          {label}
        </label>
      ) : null}
      <textarea
        id={tid}
        rows={rows}
        className={`w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--input-bg)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] ${className}`}
        {...rest}
      />
    </div>
  );
}
