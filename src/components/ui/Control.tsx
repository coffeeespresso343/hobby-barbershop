import { cn } from "@/lib/cn";
import { useId, type ComponentProps, type ReactNode } from "react";

interface SelectFieldProps extends Omit<ComponentProps<"select">, "id"> {
  label: string;
  hint?: string;
  error?: string;
  /** Hide the label visually (it stays available to screen readers). */
  hideLabel?: boolean;
  children: ReactNode;
}

export function SelectField({
  label,
  hint,
  error,
  hideLabel,
  className,
  children,
  ...rest
}: SelectFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div>
      <label
        htmlFor={id}
        className={cn("label-mono text-espresso", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? noteId : undefined}
        className={cn(
          "block min-h-12 w-full rounded-2xl border bg-cream px-3 text-espresso hover:border-espresso/50",
          hideLabel ? "mt-0" : "mt-2",
          error ? "border-burgundy" : "border-line",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      {error ? (
        <p id={noteId} className="mt-2 text-sm text-burgundy">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface CheckboxFieldProps extends Omit<
  ComponentProps<"input">,
  "id" | "type"
> {
  label: string;
  hint?: string;
}

export function CheckboxField({
  label,
  hint,
  className,
  ...rest
}: CheckboxFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div>
      <div className="flex min-h-12 items-center gap-3">
        <input
          id={id}
          type="checkbox"
          aria-describedby={hint ? hintId : undefined}
          className={cn("size-5 shrink-0 accent-burgundy", className)}
          {...rest}
        />
        <label htmlFor={id} className="text-espresso">
          {label}
        </label>
      </div>
      {hint ? (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
