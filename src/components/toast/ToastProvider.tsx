import { CheckCircle, Info, TriangleAlert, X } from "lucide-react";
import {
  ToastContext,
  type ToastApi,
  type ToastOptions,
  type ToastTone,
} from "./toastContext";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

interface ToastItems {
  id: string;
  tone: ToastTone;
  message: string;
  title?: string;
  duration: number;
}

const MAX_VISIBLE = 3;
const DEFAULT_DURATION: Record<ToastTone, number> = {
  success: 4000,
  info: 5000,
  error: 8000,
};

const ICONS = {
  success: CheckCircle,
  info: Info,
  error: TriangleAlert,
} as const;

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItems;
  onDismiss: (id: string) => void;
}) {
  const { id, tone, title, message, duration } = toast;

  const Icon = ICONS[tone];
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const start = useCallback(() => {
    if (duration <= 0) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => {
      onDismiss(id);
    }, remaining.current);
  }, [duration, id, onDismiss]);

  const pause = useCallback(() => {
    if (duration <= 0 || timer.current === undefined) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    remaining.current = Math.max(
      1000,
      remaining.current - (Date.now() - startedAt.current),
    );
  }, [duration]);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  return (
    <div
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
      className={cn(
        "pointer-events-auto rounded-2xl flex animate-toast-in items-start gap-3 border px-4 py-3.5 text-cream",
        tone === "error"
          ? "border-gold/60 bg-burgundy"
          : "border-beige/25 bg-espresso",
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 size-5 shrink-0",
          tone === "error"
            ? "text-red-500"
            : tone === "success"
              ? "text-emerald-600"
              : "text-gold",
        )}
      />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <p
          className={cn(
            "text-sm break-words",
            title ? "text-beige" : "text-cream",
          )}
        >
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="-mr-1 inline-flex size-8 shrink-0 items-center justify-center text-beige hover:text-cream"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItems[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string, options: ToastOptions = {}): string => {
      const id = `toast-${(counter.current += 1)}`;
      const duration = options.duration ?? DEFAULT_DURATION[tone];

      setToasts((current) => {
        // The same message twice replaces the old one instead of stacking.
        const rest = current.filter(
          (t) => !(t.tone === tone && t.message === message),
        );

        return [
          ...rest,
          { id, tone, message, title: options.title, duration },
        ].slice(-MAX_VISIBLE);
      });

      return id;
    },
    [],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message, options) => push("success", message, options),
      error: (message, options) => push("error", message, options),
      info: (message, options) => push("info", message, options),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        role="region"
        aria-label="Notifications"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-stretch gap-3",
          "px-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
          "sm:inset-x-auto sm:right-0 sm:w-[26rem] sm:pr-6",
        )}
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
