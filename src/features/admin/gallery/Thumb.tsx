import { cn } from "@/lib/cn";
import { useState } from "react";

export function Thumb({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);

  const usable = src && src !== failed ? src : null;

  return (
    <div
      className={cn("relative rounded-2xl overflow-hidden bg-beige", className)}
    >
      {usable ? (
        <img
          src={usable}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(usable)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <p className="label-mono absolute inset-0 flex items-center justify-center p-3 text-center text-muted">
          {src ? "Image unavailable" : "No photo yet"}
        </p>
      )}
    </div>
  );
}
