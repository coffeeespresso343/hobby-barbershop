import { cn } from "@/lib/cn";
import { Link } from "react-router-dom";

interface LogoProps {
  tone?: "dark" | "light";
  className?: string;
}

const Logo = ({ tone = "dark", className }: LogoProps) => {
  const onDark = tone === "light";

  return (
    <Link to="/" className={cn("inline-flex items-center gap-3", className)}>
      {" "}
      <span
        className={cn(
          "h-9 w-4 shrink-0 rounded-full border-2",
          onDark ? "border-gold" : "border-burgundy",
        )}
        style={{
          backgroundImage: `repeating-linear-gradient(-35deg, var(--color-burgundy) 0 5px,
        var(--color-cream) 5px 10px)`,
        }}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-2xl font-semibold uppercase tracking-[0.04rem]",
            onDark ? "text-cream" : "text-burgundy",
          )}
        >
          Hobby
        </span>
        <span
          className={cn(
            "label-mono mt-1 text-[0.625rem]",
            onDark ? "text-gold" : "text-espresso",
          )}
        >
          Barbershop
        </span>
      </span>
    </Link>
  );
};

export default Logo;
