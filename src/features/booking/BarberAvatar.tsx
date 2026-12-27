import { cn } from "@/lib/cn";
import { useState } from "react";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "?")
    .join("");
}

const BarberAvatar = ({
  name,
  src,
  className,
}: {
  name: string;
  src: string | null;
  className?: string;
}) => {
  const [failed, setFailed] = useState<string | null>(null);
  const usable = src && src !== failed ? src : null;
  return (
    <span
      className={cn(
        "relative inline-flex rounded-full size-14 shrink-0 items-center justify-center overflow-hidden bg-beige font-display text-xl text-burgundy",
        className,
      )}
    >
      {usable ? (
        <img
          src={usable}
          alt=""
          loading="lazy"
          onError={() => setFailed(usable)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
};

export default BarberAvatar;
