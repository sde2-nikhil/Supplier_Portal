import { EDGE_MARGIN, GAP, LIST_MAX_HEIGHT, MIN_HEIGHT } from "@/constants/ui";
import type {
  ComputePositionArgs,
  PopupPosition,
} from "@/types/filter.utils.types";

export const findPinnedBar = (
  x: number,
  y: number,
  trigger: HTMLElement,
  popup: HTMLElement | null,
): DOMRect | null => {
  for (const el of document.elementsFromPoint(x, y)) {
    if (popup?.contains(el)) continue;

    for (
      let node: HTMLElement | null = el as HTMLElement;
      node && node !== document.body && node !== document.documentElement;
      node = node.parentElement
    ) {
      if (node.contains(trigger)) break;

      const { position } = getComputedStyle(node);
      if (position === "fixed" || position === "sticky") {
        return node.getBoundingClientRect();
      }
    }
  }

  return null;
};

export const getPinnedInsets = (
  viewTop: number,
  viewBottom: number,
  trigger: HTMLElement,
  popup: HTMLElement | null,
): { top: number; bottom: number } => {
  let top = viewTop;
  let bottom = viewBottom;
  const mid = (viewTop + viewBottom) / 2;

  document.querySelectorAll<HTMLElement>("[data-pinned-bar]").forEach((el) => {
    if (el.contains(trigger) || popup?.contains(el)) return;

    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;

    if (r.top > mid) bottom = Math.min(bottom, r.top);
    else if (r.bottom < mid) top = Math.max(top, r.bottom);
  });

  return { top, bottom };
};

export const computePopupPosition = ({
  trigger,
  portalTarget,
  popup,
  list,
  header,
  footer,
  width: preferredWidth,
  align = "start",
}: ComputePositionArgs): PopupPosition => {
  const insideDialog = portalTarget instanceof HTMLDialogElement;
  const rect = trigger.getBoundingClientRect();

  const origin = insideDialog
    ? portalTarget.getBoundingClientRect()
    : { left: 0, top: 0, bottom: window.innerHeight };

  const vv = window.visualViewport;
  const viewTop = vv?.offsetTop ?? 0;
  const viewLeft = vv?.offsetLeft ?? 0;
  const viewBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  const viewRight = vv ? vv.offsetLeft + vv.width : window.innerWidth;

  const panelRect = trigger.closest(".modal-panel")?.getBoundingClientRect();

  let usableTop = Math.max(panelRect?.top ?? viewTop, viewTop);
  let usableBottom = Math.min(panelRect?.bottom ?? viewBottom, viewBottom);
  const dialogRect = insideDialog ? portalTarget.getBoundingClientRect() : null;
  const usableLeft = Math.max(
    panelRect?.left ?? viewLeft,
    viewLeft,
    dialogRect?.left ?? -Infinity,
  );
  const usableRight = Math.min(
    panelRect?.right ?? viewRight,
    viewRight,
    dialogRect?.right ?? Infinity,
  );

  const probeX = Math.min(
    Math.max(rect.left + rect.width / 2, viewLeft + 1),
    viewRight - 1,
  );
  const viewMid = (viewTop + viewBottom) / 2;

  const bottomBar = findPinnedBar(probeX, viewBottom - 2, trigger, popup);
  if (bottomBar && bottomBar.top > viewMid) {
    usableBottom = Math.min(usableBottom, bottomBar.top);
  }

  const topBar = findPinnedBar(probeX, viewTop + 2, trigger, popup);
  if (topBar && topBar.bottom < viewMid) {
    usableTop = Math.max(usableTop, topBar.bottom);
  }

  const pinned = getPinnedInsets(viewTop, viewBottom, trigger, popup);
  usableTop = Math.max(usableTop, pinned.top);
  usableBottom = Math.min(usableBottom, pinned.bottom);

  const minTop = usableTop + EDGE_MARGIN;
  const maxBottom = usableBottom - EDGE_MARGIN;
  const minLeft = usableLeft + EDGE_MARGIN;
  const maxRight = usableRight - EDGE_MARGIN;

  const spaceBelow = maxBottom - rect.bottom - GAP;
  const spaceAbove = rect.top - minTop - GAP;

  const naturalHeight =
    Math.min(list?.scrollHeight ?? 0, LIST_MAX_HEIGHT) +
    (header?.offsetHeight ?? 0) +
    (footer?.offsetHeight ?? 0) +
    2;

  const placeAbove = naturalHeight > spaceBelow && spaceAbove > spaceBelow;
  const maxHeight = Math.max(placeAbove ? spaceAbove : spaceBelow, MIN_HEIGHT);

  const width = Math.max(
    Math.min(preferredWidth ?? rect.width, maxRight - minLeft),
    0,
  );
  const anchorLeft = align === "end" ? rect.right - width : rect.left;
  const viewportLeft = Math.min(
    Math.max(anchorLeft, minLeft),
    Math.max(maxRight - width, minLeft),
  );
  const left = viewportLeft - origin.left;

  return placeAbove
    ? {
        placement: "top",
        left,
        width,
        bottom: origin.bottom - rect.top,
        maxHeight,
      }
    : {
        placement: "bottom",
        left,
        width,
        top: rect.bottom - origin.top,
        maxHeight,
      };
};

export const isSamePosition = (a: PopupPosition, b: PopupPosition) =>
  a.placement === b.placement &&
  a.left === b.left &&
  a.width === b.width &&
  a.top === b.top &&
  a.bottom === b.bottom &&
  a.maxHeight === b.maxHeight;
