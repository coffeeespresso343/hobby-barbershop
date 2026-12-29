import { cn } from "@/lib/cn";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "?")
    .join("");
}

const UserAvatar = ({
  name,
  className,
}: {
  name: string;
  className?: string;
}) => {
  return (
    <span
      className={cn(
        "inline-flex rounded-full size-14 shrink-0 items-center justify-center overflow-hidden bg-beige font-display text-xl text-burgundy",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
};

export default UserAvatar;
