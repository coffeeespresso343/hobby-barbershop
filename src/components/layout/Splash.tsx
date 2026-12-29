import { useEffect, useRef, useState } from "react";
import logo from "@/assets/brand/hobby-barber-shop-logo.svg";

const SEEN_KEY = "hobby-splash-seen";
/** How long the logo may take to arrive. After that the splash is skipped, never waited for. */
const LOGO_WAIT_MS = 2500;
/** The loading bar fills over 2.6 s; the wipe starts just after. */
const LOAD_MS = 2800;
/** Length of the circle wipe (keep in step with --splash-exit in index.css). */
const EXIT_MS = 800;

type Phase = "wait" | "load" | "exit" | "done";

/** Once per browser session, only when the visit starts on the home page, never with reduced motion. */
function shouldShow(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.pathname !== "/") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return false;
  try {
    return window.sessionStorage.getItem(SEEN_KEY) !== "1";
  } catch {
    return true;
  }
}

/**
 * Cream screen with the round badge, a barber-pole loading bar, then a circle
 * wipe that reveals the home page (already drawn underneath). It starts once the
 * logo file has loaded, shows once per session on the home page, and does not
 * run with "reduce motion". Skip with the button, Escape, or by waiting.
 *
 * It covers the whole page, so it is a modal dialog: focus sits on Skip and
 * cannot wander into the page behind it. The loading bar is decoration (it does
 * not measure real loading), so it is hidden from assistive tech.
 */
export function Splash() {
  const [phase, setPhase] = useState<Phase>(() =>
    shouldShow() ? "wait" : "done",
  );
  const skipRef = useRef<HTMLButtonElement>(null);
  const active = phase !== "done";

  useEffect(() => {
    if (!active) return;
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode: the splash may show again, which is harmless */
    }
    skipRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape")
        setPhase((p) => (p === "load" ? "exit" : p === "wait" ? "done" : p));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useEffect(() => {
    if (phase === "done") return;
    const next: Record<Exclude<Phase, "done">, [Phase, number]> = {
      wait: ["done", LOGO_WAIT_MS],
      load: ["exit", LOAD_MS],
      exit: ["done", EXIT_MS],
    };
    const [to, ms] = next[phase];
    const timer = window.setTimeout(() => setPhase(to), ms);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hobby Barbershop"
      data-phase={phase}
      className="splash"
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          event.preventDefault();
          skipRef.current?.focus();
        }
      }}
    >
      <div className="splash-logo">
        <img
          src={logo}
          alt=""
          width={1000}
          height={1000}
          decoding="async"
          onLoad={(event) => {
            void event.currentTarget
              .decode()
              .catch(() => undefined)
              .then(() => setPhase((p) => (p === "wait" ? "load" : p)));
          }}
          onError={() => setPhase("done")}
        />
      </div>

      <span className="splash-welcome font-editorial text-sm bg-linear-to-t from-beige to-burgundy bg-clip-text text-transparent text-center font-bold uppercase tracking-widest sm:text-base">
        Welcome to Hobby Barbershop!
      </span>

      <div className="splash-pole" aria-hidden="true">
        <span className="splash-cap" />
        <div className="splash-tube">
          <div className="splash-progress">
            <div className="splash-stripes" />
          </div>
        </div>
        <span className="splash-cap" />
      </div>

      <button
        ref={skipRef}
        type="button"
        className="splash-skip"
        onClick={() =>
          setPhase((p) => (p === "load" ? "exit" : p === "wait" ? "done" : p))
        }
      >
        Skip
      </button>
    </div>
  );
}
