import { navItems } from "@/config/site";
import Logo from "../ui/Logo";
import { NavLink, useLocation } from "react-router-dom";
import { ButtonLink } from "../ui/Button";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useEffect, useState } from "react";
import { useScroll } from "@/hooks/useScroll";
import AccountLinks from "./AccountLinks";

const DESKTOP_BREAKPOINT = 1024;

const Navbar = () => {
  const scrolled = useScroll();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    const onResize = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT) setOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-cream transition-[padding,border-color] duration-300 ease-soft",
        scrolled || open ? "border-line py-3" : "border-transparent py-5",
      )}
    >
      <div className="container-page flex items-center justify-between gap-6">
        <Logo />

        <nav className="hidden lg:block">
          <ul className="flex items-center gap-10">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "label-mono relative inline-block py-2 text-espresso",
                      "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-burgundy",
                      "after:transition-transform after:duration-300 after:ease-soft hover:after:scale-x-100",
                      isActive ? "after:scale-x-100" : "after:scale-x-0",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-6">
          <AccountLinks layout="desktop" />
          <div className="hidden lg:inline-flex">
            <ButtonLink to="/book" className="lg:inline-flex">
              Book a chair
            </ButtonLink>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 items-center justify-center text-burgundy lg:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto border-t border-line bg-cream lg:hidden"
        >
          <nav className="container-page py-8">
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.to} className="border-b border-line">
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "display-lg text-xl block py-5",
                        isActive ? "text-burgundy" : "text-expresso",
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <ButtonLink to="/book" size="lg" className="mt-8 ">
              Book a chair
            </ButtonLink>

            <AccountLinks layout="mobile" />
          </nav>
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
