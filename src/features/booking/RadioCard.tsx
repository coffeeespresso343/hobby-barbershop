import { cn } from "@/lib/cn";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

interface RadioCardProps {
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}
const RadioCard = ({
  name,
  value,
  checked,
  onSelect,
  disabled,
  className,
  children,
}: RadioCardProps) => {
  return (
    <label
      className={cn(
        "relative block rounded-lg border transition-all duration-200",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-burgundy",
        "active:-translate-y-0.5",
        checked ? "border-burgundy bg-beige/60" : "border-line bg-cream",
        disabled
          ? "cursor-not-allowed opacity-40"
          : "cursor-pointer hover:border-espresso",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      {children}
      {checked && (
        <Check size={16} className="absolute top-2 right-2 text-burgundy" />
      )}
    </label>
  );
};

export default RadioCard;
