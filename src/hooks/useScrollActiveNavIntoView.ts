import { useEffect, useRef, type RefObject } from "react";
import { useLocation } from "react-router-dom";

export const useScrollActiveNavIntoView = (
  containerRef: RefObject<HTMLElement | null>,
  active = true,
) => {
  const { pathname } = useLocation();
  const wasActive = useRef(false);

  useEffect(() => {
    const justActivated = active && !wasActive.current;
    wasActive.current = active;
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const link = container.querySelector<HTMLElement>('[aria-current="page"]');
    if (!link) return;

    const c = container.getBoundingClientRect();
    if (c.height === 0) return;

    const l = link.getBoundingClientRect();
    const margin = 12;
    if (l.top >= c.top + margin && l.bottom <= c.bottom - margin) return;

    const top =
      container.scrollTop + (l.top - c.top) - (c.height - l.height) / 2;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    container.scrollTo({
      top: Math.max(0, top),
      behavior: justActivated || reduceMotion ? "auto" : "smooth",
    });
  }, [pathname, active, containerRef]);
};
