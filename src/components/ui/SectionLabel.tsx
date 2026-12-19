import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionLabelProps {
  /** Section number, for example "01". Only use where the order matters. */
  index?: string;
  tone?: "default" | "onDark";
  className?: string;
  children: ReactNode;
}

export function SectionLabel({
  index,
  tone = "default",
  className,
  children,
}: SectionLabelProps) {
  return (
    <p
      className={cn(
        "label-mono",
        tone === "onDark" ? "text-gold" : "text-burgundy",
        className,
      )}
    >
      {index ? <span aria-hidden="true">{index} / </span> : null}
      {children}
    </p>
  );
}
