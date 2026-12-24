import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";

export type ButtonVariant = "primary" | "secondary" | "light" | "outlineLight";
type ButtonSize = "md" | "lg";

interface StyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: StyleOptions = {}): string {
  return cn(
    // Base
    "inline-flex items-center justify-center gap-2",
    "whitespace-nowrap rounded-full",
    "font-display font-medium tracking-[0.12em]",

    // Interaction
    "transition-[background-color,color,border-color,transform]",
    "duration-300 ease-soft",
    "hover:-translate-y-0.5",
    "active:translate-y-0 active:scale-[0.98]",

    // Focus
    "focus-visible:outline-2 focus-visible:outline-offset-4",
    "focus-visible:outline-burgundy",

    // Disabled
    "disabled:pointer-events-none disabled:opacity-50",
    "disabled:hover:translate-y-0 disabled:active:scale-100",

    variants[variant],
    sizes[size],
    className,
  );
}

const variants: Record<ButtonVariant, string> = {
  primary: ["bg-burgundy text-cream", "hover:bg-espresso"].join(" "),

  secondary: [
    "border border-burgundy text-burgundy",
    "hover:bg-burgundy hover:text-cream",
  ].join(" "),

  light: ["bg-beige text-espresso", "hover:bg-cream"].join(" "),

  outlineLight: [
    "border border-cream/60 text-cream",
    "hover:bg-cream hover:text-burgundy",
  ].join(" "),
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-6 text-xs sm:text-sm",
  lg: "min-h-14 px-8 sm:px-9 text-sm sm:text-base",
};

type ButtonProps = StyleOptions & ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({
  variant,
  size,
  className,
  type = "button",
  ...rest
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...rest}
    />
  );
};

type ButtonLinkProps = StyleOptions & Omit<LinkProps, "className">;

export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...rest} />
  );
}
