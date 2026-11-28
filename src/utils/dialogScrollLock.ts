const activeDialogs = new Map<HTMLDialogElement, number>();
let scrollSnapshot: { x: number; y: number } | null = null;

const SCROLL_LOCK_ATTR = "data-scroll-locked";

const lockPage = () => {
  const root = document.documentElement;
  scrollSnapshot = { x: window.scrollX, y: window.scrollY };

  const hasClassicScrollbar = window.innerWidth > root.clientWidth;
  root.setAttribute(SCROLL_LOCK_ATTR, hasClassicScrollbar ? "gutter" : "");
};

const unlockPage = () => {
  document.documentElement.removeAttribute(SCROLL_LOCK_ATTR);

  const snapshot = scrollSnapshot;
  scrollSnapshot = null;
  if (
    snapshot &&
    (window.scrollX !== snapshot.x || window.scrollY !== snapshot.y)
  ) {
    window.scrollTo({ left: snapshot.x, top: snapshot.y, behavior: "instant" });
  }
};

const lockScrollOutsideDialogs = (dialog: HTMLDialogElement) => {
  if (activeDialogs.size === 0) lockPage();
  activeDialogs.set(dialog, (activeDialogs.get(dialog) ?? 0) + 1);

  let released = false;

  return () => {
    if (released) return;
    released = true;

    const lockCount = activeDialogs.get(dialog) ?? 0;
    if (lockCount > 1) {
      activeDialogs.set(dialog, lockCount - 1);
    } else {
      activeDialogs.delete(dialog);
    }

    if (activeDialogs.size === 0) unlockPage();
  };
};

export default lockScrollOutsideDialogs;
