import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "min-h-14 rounded-[var(--radius-card)] border-2 border-ink bg-white px-4 text-lg outline-none placeholder:text-ink-soft/60 focus:border-accent aria-invalid:border-accent";

/** Label + input + pesan error yang terhubung lewat aria-describedby. */
export function Field({
  label,
  error,
  id,
  className,
  ...props
}: ComponentProps<"input"> & { label: string; error?: string; id: string }) {
  const errorId = `${id}-error`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        className={cn(inputClass, "w-full")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm font-medium text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[var(--radius-card)] border-2 border-accent bg-accent-soft px-4 py-3 text-sm font-medium">
      {message}
    </p>
  );
}
