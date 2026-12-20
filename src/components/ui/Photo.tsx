import { useState } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/cn";

interface PhotoProps {
  /** Image URL (Supabase Storage). When empty or broken, a placeholder shows. */
  src?: string | null;
  alt: string;
  /** Text on the placeholder, so each empty slot says which photo belongs there. */
  label?: string;
  /** Load immediately instead of lazily. Use for the first image on a page. */
  priority?: boolean;
  /** Give the box its size here, for example `aspect-[4/5] w-full`. */
  className?: string;
}

/**
 * A photo that wipes into view. Without a usable `src` it renders a quiet
 * striped placeholder, so the layout can be judged before photography exists.
 *
 * The outer box is observed and sized by the caller. The inner box is the part
 * that is clipped and revealed, so the observer never watches a clipped element.
 */
export function Photo({
  src,
  alt,
  label = "Photo coming soon",
  priority = false,
  className,
}: PhotoProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.05 });
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const usableSrc = src && src !== failedSrc ? src : null;
  const placeholderLabel =
    src && src === failedSrc ? "Photo unavailable" : label;

  return (
    <div ref={ref} className={cn("relative ", className)}>
      <div
        data-revealed={inView}
        className={cn(
          "group absolute inset-0 rounded-2xl overflow-hidden bg-beige",
          "[clip-path:inset(0_0_100%_0)] transition-[clip-path] duration-[1100ms] ease-soft",
          "data-[revealed=true]:[clip-path:inset(0)]",
        )}
      >
        {usableSrc ? (
          <img
            src={usableSrc}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={() => setFailedSrc(usableSrc)}
            className="absolute inset-0 size-full scale-[1.08] object-cover transition-transform duration-[1400ms] ease-soft group-data-[revealed=true]:scale-100"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, var(--color-line) 0 1px, transparent 1px 16px)",
              }}
            />
            <p className="label-mono absolute bottom-4 left-4 text-espresso/70">
              {placeholderLabel}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
