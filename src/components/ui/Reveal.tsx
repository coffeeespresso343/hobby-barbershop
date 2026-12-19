import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}
const Reveal = ({ children, className, delay = 0 }: RevealProps) => {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: inView ? `${delay}ms` : undefined }}
      className={cn(
        "transition-[opacity,translate] duration-700 ease-soft",
        inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Reveal;
