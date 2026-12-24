import { cn } from "@/lib/cn";
import { Eye, EyeOff, Info, TriangleAlert } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";

interface TextFieldProps extends Omit<ComponentProps<"input">, "id"> {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
}

export function TextField({
  label,
  error,
  hint,
  trailing,
  className,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="label-mono text-espresso">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          className={cn(
            "block min-h-12 w-full rounded-2xl border bg-cream px-4 text-espresso placeholder:text-muted/70",
            "transition-colors duration-200 hover:border-espresso/80",
            error ? "border-rose-500" : "border-line",
            trailing ? "pr-12" : undefined,
            className,
          )}
          {...rest}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-0 flex items-center">
            {trailing}
          </div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} className="mt-2 text-sm text-rose-500">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailing">;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="inline-flex size-12 items-center justify-center text-muted hover:text-espresso"
        >
          <Icon className="size-5" />
        </button>
      }
    />
  );
}

export function FormMessage({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: ReactNode;
}) {
  const Icon = tone === "error" ? TriangleAlert : Info;

  return (
    <div
      className={cn(
        "border flex flex-col items-center rounded-lg px-4 py-3 text-sm",
        tone === "error"
          ? "border-red-500/15 bg-red-500/5 text-burgundy"
          : "border-emerald-500/15 bg-emerald-500/5 text-espresso",
      )}
    >
      <span
        className={cn(
          "mb-2 flex w-12 h-12 items-center rounded-2xl justify-center p-2",
          tone === "error"
            ? "bg-red-500/20 text-red-500"
            : "bg-emerald-500/20 text-emerald-500",
        )}
      >
        <Icon size={24} />
      </span>
      {children}
    </div>
  );
}

interface TextAreaFieldProps extends Omit<ComponentProps<"textarea">, "id"> {
  label: string;
  hint?: string;
}

export function TextAreaField({
  label,
  hint,
  className,
  ...rest
}: TextAreaFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div>
      <label htmlFor={id} className="label-mono text-espresso">
        {label}
      </label>

      <textarea
        id={id}
        className={cn(
          "mt-2 block min-h-24 w-full text-[13px] rounded-2xl resize-y border border-line bg-cream px-4 py-3 text-espresso placeholder:text-muted/70",
          "transition-colors duration-200 hover:border-espresso/50",
          className,
        )}
        {...rest}
      />
      {hint && (
        <p id={hintId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
