import { flushSync } from "react-dom";

const FALLBACK_MS = 250;
let fallbackTimer: number | undefined;

export function runThemeTransition(update: () => void): void {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion) {
    update();
    return;
  }

  if (typeof document.startViewTransition === "function") {
    root.classList.add("theme-vt");
    const cleanup = () => root.classList.remove("theme-vt");

    const transition = document.startViewTransition(() => {
      flushSync(update);
    });
    transition.finished.then(cleanup, cleanup);
    return;
  }

  window.clearTimeout(fallbackTimer);
  root.classList.add("theme-fade");
  update();
  fallbackTimer = window.setTimeout(
    () => root.classList.remove("theme-fade"),
    FALLBACK_MS + 50,
  );
}
