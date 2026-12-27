import { useShopInfo } from "@/features/shop/querys";
import { useEffect } from "react";
import { useMatches } from "react-router-dom";

export interface RouteHandle {
  /** Short page name for the browser tab, for example "Services". */
  title?: string;
}

/**
 * Sets the browser tab title from the matched route's `handle.title`, so every
 * page has its own title (it is also the first thing a screen reader announces).
 */
export function RouteTitle() {
  const matches = useMatches();
  const { name } = useShopInfo();

  const title = [...matches]
    .reverse()
    .map((match) => (match.handle as RouteHandle | undefined)?.title)
    .find((value): value is string => Boolean(value));

  useEffect(() => {
    document.title = title ? `${title} | ${name}` : name;
  }, [title, name]);

  return null;
}
