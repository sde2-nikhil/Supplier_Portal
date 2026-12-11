const ATTRIBUTE = "tabSlide";
let timer: number | undefined;

export const SUPPORTS_VIEW_TRANSITIONS =
  typeof document !== "undefined" && "startViewTransition" in document;

export const markTabDirection = (fromIndex: number, toIndex: number) => {
  if (!SUPPORTS_VIEW_TRANSITIONS) return;
  const root = document.documentElement;
  root.dataset[ATTRIBUTE] = toIndex >= fromIndex ? "forward" : "back";
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    delete root.dataset[ATTRIBUTE];
  }, 600);
};
