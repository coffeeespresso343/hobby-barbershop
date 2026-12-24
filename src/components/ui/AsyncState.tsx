import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-beige", className)} />;
}

export function LoadingRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="border-t border-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-3 border-b border-line py-7">
          <SkeletonBlock className="h-7 w-2/3 rounded-xl" />
          <SkeletonBlock className="h-4 w-full max-w-md rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function ErrorNotice({
  what,
  onRetry,
}: {
  what: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-red-400/20 bg-red-400/10 p-6">
      <p className="text-espresso text-center">
        We could not load the {what}. Check your connection and try again.
      </p>
      <Button variant="secondary" onClick={onRetry}>
        <RotateCcw size={14} strokeWidth={2.5} />
        Try again
      </Button>
    </div>
  );
}

export function EmptyNotice({ children }: { children: ReactNode }) {
  return (
    <p className="border-2 rounded-xl border-dashed border-line p-6 text-muted">
      {children}
    </p>
  );
}
