import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ReactNode } from "react";

interface AuthShellProps {
  eyebrow: string;
  headlines: [string, string];
  blurb: string;
  title: string;
  footer: ReactNode;
  children: ReactNode;
}
const AuthShell = ({
  eyebrow,
  headlines,
  blurb,
  title,
  footer,
  children,
}: AuthShellProps) => {
  return (
    <section className="grid lg:min-h-[calc(100svh-5.25rem)] lg:grid-cols-2">
      <div className="hidden bg-burgundy px-12 py-20 lg:flex lg:flex-col lg:justify-center xl:px-20">
        <SectionLabel tone="onDark">{eyebrow}</SectionLabel>
        <p className="mt-6 font-display text-7xl leading-[0.9] font-semibold tracking-[-0.01em] text-cream uppercase">
          {headlines[0]} <br />
          <span className="text-beige">{headlines[1]}</span>
        </p>
        <p className="mt-8 max-w-sm text-lg text-beige">{blurb}</p>
      </div>

      <div className="flex items-center px-5 py-14 sm:px-10 md:py-20">
        <div className="mx-auto w-full max-w-md">
          <h1 className="display-lg">{title}</h1>
          <div className="mt-10">{children}</div>
          <div className="mt-8 border-t border-line pt-6 text-center text-muted">
            {footer}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthShell;
