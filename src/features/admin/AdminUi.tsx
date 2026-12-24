import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import Reveal from "@/components/ui/Reveal";
import { Trash2 } from "lucide-react";

export function ActiveBadge({
  active,
  activeLabel = "Active",
  inactiveLabel = "Hidden",
}: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <span
      className={cn(
        "label-mono border rounded-full px-3 py-1",
        active
          ? "border-burgundy/20 bg-burgundy/10 text-burgundy"
          : "border-line text-muted",
      )}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

/** A heading row with an action on the right. */
export function PanelHeader({
  title,
  intro,
  action,
}: {
  title: string;
  intro?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="display-md">{title}</h2>
        {intro ? <p className="mt-2 max-w-2xl text-muted">{intro}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Two-step delete: the first click asks, the second does it. Focus starts on the safe choice. */
export function ConfirmDelete({
  name,
  onConfirm,
  pending,
}: {
  name: string;
  onConfirm: () => void;
  pending: boolean;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="label-mono py-2 text-muted transition hover:text-burgundy active:scale-95"
      >
        <Trash2 size={16} />
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-label={`Confirm deleting ${name}`}
      className="flex flex-wrap flex-col items-center gap-3"
    >
      <div className="text-sm flex-1 text-espresso">
        Delete {name} for good?
      </div>
      <Button
        variant="secondary"
        autoFocus
        onClick={() => setAsking(false)}
        disabled={pending}
      >
        Keep
      </Button>
      <Button onClick={onConfirm} disabled={pending}>
        {pending ? "Deleting…" : "Yes, delete"}
      </Button>
    </div>
  );
}

/** Wraps an edit form so it reads as one object inside a list. */
export function EditorPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <div className="border rounded-2xl border-burgundy bg-cream p-5 md:p-6">
        <h3 className="display-md">{title}</h3>
        <div className="mt-5">{children}</div>
      </div>
    </Reveal>
  );
}
