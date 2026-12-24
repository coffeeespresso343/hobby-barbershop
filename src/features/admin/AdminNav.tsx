import { cn } from "@/lib/cn";
import { Link } from "react-router-dom";
import { ADMIN_SECTIONS, type AdminSection } from "./libs";
import { useEffect, useRef } from "react";

const AdminNav = ({ current }: { current: AdminSection }) => {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    ref.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });
  }, [current]);

  return (
    <nav className="-mx-1 overflow-x-auto scrollbar-none border-b border-line scroll-smooth">
      <ul className="flex min-w-max gap-1 px-1">
        {ADMIN_SECTIONS.map((section) => (
          <li key={section.id}>
            <Link
              ref={section.id === current ? ref : null}
              to={`?section=${section.id}`}
              className={cn(
                "label-mono block border-b-2 px-4 py-4 transition",
                section.id === current
                  ? "border-burgundy text-burgundy"
                  : "border-transparent text-muted hover:text-espresso active:-translate-y-0.5",
              )}
            >
              {section.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default AdminNav;
