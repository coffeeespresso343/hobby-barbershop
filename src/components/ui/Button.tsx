import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";

export type ButtonVariant = "primary" | "secondary" | "light" | "outlineLight";
type ButtonSize = "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-burgundy text-cream hover:bg-espresso",
  secondary: "border border-burgundy text-burgundy hover:text-cream",
  light: "bg-beige text-expresso hover:bg-cream",
  outlineLight:
    "border border-cream/60 text-cream hover:bg-cream hover:text-burgundy",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-6 text-sm",
  lg: "min-h-14 px-9 text-base",
};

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
    "inline-flex rounded-full items-center justify-center gap-2 font-display font-medium  tracking-[0.14rem]",
    "transition-colors duration-300 ease-soft active:scale-98",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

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
