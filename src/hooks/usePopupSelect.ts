import type { PopupAlign, PopupPosition } from "@/types/filter.utils.types";
import { computePopupPosition, isSamePosition } from "@/utils/filter.utils";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

interface UsePopupSelectOptions {
  count: number;
  selectedIndex: number;
  onChoose: (index: number) => void | Promise<void>;
  disabled?: boolean;
  popupWidth?: number;
  align?: PopupAlign;
  closeOnPointerLeave?: boolean;
}

export const usePopupSelect = ({
  count,
  selectedIndex,
  onChoose,
  disabled = false,
  popupWidth,
  align = "start",
  closeOnPointerLeave = true,
}: UsePopupSelectOptions) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<PopupPosition | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const navigatedRef = useRef(false);
  const listboxId = useId();

  const resetNavigation = useCallback(() => {
    navigatedRef.current = false;
  }, []);

  useLayoutEffect(() => {
    setPortalTarget(containerRef.current?.closest("dialog") ?? document.body);
  }, []);

  const insideDialog = portalTarget instanceof HTMLDialogElement;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || !portalTarget) return;

    const next = computePopupPosition({
      trigger,
      portalTarget,
      popup: popupRef.current,
      list: listRef.current,
      header: headerRef.current,
      footer: footerRef.current,
      width: popupWidth,
      align,
    });

    setPosition((prev) => (prev && isSamePosition(prev, next) ? prev : next));
  }, [portalTarget, popupWidth, align]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handleScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        popupRef.current?.contains(event.target)
      ) {
        return;
      }
      updatePosition();
    };

    const vv = window.visualViewport;
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);
    vv?.addEventListener("resize", updatePosition);
    vv?.addEventListener("scroll", updatePosition);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
      vv?.removeEventListener("resize", updatePosition);
      vv?.removeEventListener("scroll", updatePosition);
    };
  }, [open, updatePosition, count]);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    setFailed(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (event: globalThis.PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (
        containerRef.current?.contains(event.target) ||
        popupRef.current?.contains(event.target)
      ) {
        return;
      }
      close();
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open, close]);

  const onContainerPointerLeave = (event: PointerEvent) => {
    if (
      closeOnPointerLeave &&
      event.pointerType === "mouse" &&
      open &&
      !busyRef.current
    ) {
      close();
    }
  };

  const openOptions = () => {
    if (disabled || count === 0) return;
    navigatedRef.current = false;
    setActiveIndex(Math.max(0, selectedIndex));
    setFailed(false);
    setOpen(true);
  };

  const toggle = () => (open ? close() : openOptions());

  const choose = async (index: number, viaKeyboard = false) => {
    if (busyRef.current || index < 0 || index >= count) return;
    busyRef.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await onChoose(index);
      close(viaKeyboard);
    } catch {
      setFailed(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const move = (delta: number) => {
    navigatedRef.current = true;
    setActiveIndex((i) => Math.min(Math.max(i + delta, 0), count - 1));
  };

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (disabled || count === 0) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (open) move(1);
        else openOptions();
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) move(-1);
        else openOptions();
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          navigatedRef.current = true;
          setActiveIndex(0);
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          navigatedRef.current = true;
          setActiveIndex(count - 1);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (open) void choose(activeIndex, true);
        else openOptions();
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          close(true);
        }
        break;
      case "Tab":
        close();
        break;
    }
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(-1);
        break;
      case "Enter":
        if (event.nativeEvent.isComposing) break;

        if (navigatedRef.current || count === 1) {
          event.preventDefault();
          void choose(activeIndex, true);
          break;
        }

        if (window.matchMedia?.("(pointer: coarse)").matches) break;

        event.preventDefault();
        setActiveIndex(0);
        navigatedRef.current = true;
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;
      case "Tab":
        close();
        break;
    }
  };

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const list = listRef.current;
    const item = document.getElementById(`${listboxId}-option-${activeIndex}`);
    if (!list || !item) return;

    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [open, activeIndex, listboxId]);

  const positioned = position !== null;
  const placeAbove = position?.placement === "top";
  const base = insideDialog ? "absolute" : "fixed";

  const popupStyle: CSSProperties = position
    ? {
        position: base,
        left: position.left,
        width: position.width,
        top: position.top,
        bottom: position.bottom,
      }
    : { position: base, left: 0, top: 0, width: 0 };

  return {
    open,
    close,
    toggle,
    openOptions,
    choose,
    busy,
    failed,
    activeIndex,
    setActiveIndex,
    positioned,
    placeAbove,
    portalTarget,
    popupStyle,
    maxHeight: position?.maxHeight,
    listboxId,
    optionId: (index: number) => `${listboxId}-option-${index}`,
    containerRef,
    triggerRef,
    popupRef,
    listRef,
    headerRef,
    footerRef,
    onContainerPointerLeave,
    onTriggerKeyDown,
    onSearchKeyDown,
    resetNavigation,
  };
};
