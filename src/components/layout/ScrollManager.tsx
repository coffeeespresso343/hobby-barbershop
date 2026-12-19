import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    document.getElementById("main")?.focus({
      preventScroll: true,
    });
  }, [pathname, hash]);

  return null;
};

export default ScrollManager;
