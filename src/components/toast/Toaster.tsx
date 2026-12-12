import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type FC,
  type KeyboardEvent,
  type FocusEvent,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import ToastItem from "@/components/toast/ToastItem";
import { toastStore } from "@/context/toast/toast.store";
import type { Toast } from "@/context/toast/toast.types";
import NetworkStatusToasts from "@/components/toast/NetworkStatusToasts";

const supportsPopover =
  typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

let modalStack: HTMLDialogElement[] = [];

const isModal = (dialog: HTMLDialogElement) => {
  try {
    return dialog.matches(":modal");
  } catch {
    return false;
  }
};

const syncModalStack = () => {
  const open = Array.from(
    document.querySelectorAll<HTMLDialogElement>("dialog[open]"),
  ).filter(isModal);
  modalStack = modalStack.filter((dialog) => open.includes(dialog));
  open.forEach((dialog) => {
    if (!modalStack.includes(dialog)) modalStack.push(dialog);
  });
};

const subscribeModals = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  return () => observer.disconnect();
};

const getTopModal = () => {
  syncModalStack();
  return modalStack.at(-1) ?? null;
};
const getServerModal = () => null;

const ToastViewport: FC<{ toasts: readonly Toast[]; paused: boolean }> = ({
  toasts,
  paused,
}) => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !supportsPopover) return;
    try {
      if (!el.matches(":popover-open")) el.showPopover();
    } catch {
      /* element detached mid-transition */
    }
  }, []);

  useEffect(
    () => () => {
      toastStore.setPaused("hover", false);
      toastStore.setPaused("focus", false);
    },
    [],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLOListElement>) => {
    if (e.key !== "Escape") return;
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-toast-id]")
      ?.dataset.toastId;
    const target = toasts.find((item) => item.id === id);
    if (!target?.dismissible) return;
    e.preventDefault();
    e.stopPropagation();
    toastStore.dismiss(target.id, "user");
  };

  const onBlur = (e: FocusEvent<HTMLOListElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      toastStore.setPaused("focus", false);
    }
  };

  return (
    <section
      ref={ref}
      popover={supportsPopover ? "manual" : undefined}
      aria-label={t("common.toast.region")}
      data-paused={paused || undefined}
      className="toast-viewport"
    >
      <ol
        className="flex flex-col"
        onMouseEnter={() => toastStore.setPaused("hover", true)}
        onMouseLeave={() => toastStore.setPaused("hover", false)}
        onFocus={() => toastStore.setPaused("focus", true)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} toast={item} />
        ))}
      </ol>
    </section>
  );
};

const ToastPortal: FC<{ toasts: readonly Toast[]; paused: boolean }> = (
  props,
) => {
  const modal = useSyncExternalStore(
    subscribeModals,
    getTopModal,
    getServerModal,
  );
  return createPortal(<ToastViewport {...props} />, modal ?? document.body);
};

const Toaster: FC = () => {
  const { toasts, paused } = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getSnapshot,
  );

  useEffect(() => {
    const sync = () =>
      toastStore.setPaused("hidden", document.visibilityState === "hidden");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      toastStore.setPaused("hidden", false);
    };
  }, []);

  return (
    <>
      <NetworkStatusToasts />
      {toasts.length > 0 && <ToastPortal toasts={toasts} paused={paused} />}
    </>
  );
};

export default Toaster;
