import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FC,
  type PointerEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { CloseIcon } from "@/assets/icons/icons";
import { TOAST_VARIANTS } from "@/components/toast/toast.styles";
import { TOAST_ASSERTIVE, TOAST_SWIPE_THRESHOLD } from "@/constants/toast";
import { toastStore } from "@/context/toast/toast.store";
import type { Toast } from "@/context/toast/toast.types";
import { cn } from "@/utils/cn";

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
}

const INTERACTIVE = "button, a, input, select, textarea, [role='button']";

const ToastItem: FC<{ toast: Toast }> = ({ toast: item }) => {
  const { t } = useTranslation();
  const drag = useRef<DragState | null>(null);
  const [dragX, setDragX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const [swipedOut, setSwipedOut] = useState<-1 | 0 | 1>(0);

  const closing = item.state === "closing";
  const style = TOAST_VARIANTS[item.variant];
  const icon = item.icon === undefined ? style.glyph : item.icon;
  const assertive = TOAST_ASSERTIVE.has(item.variant);
  const timed = Number.isFinite(item.duration);

  useEffect(() => {
    if (!swiping) return;
    toastStore.setPaused("drag", true);
    return () => toastStore.setPaused("drag", false);
  }, [swiping]);

  const close = () => toastStore.dismiss(item.id, "user");

  const runAction = () => {
    const action = item.action;
    if (!action) return;
    try {
      action.onClick();
    } catch (error) {
      console.error("[toast] action failed", error);
    }
    if (action.dismiss !== false) toastStore.dismiss(item.id, "action");
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!item.dismissible || closing || e.button !== 0) return;
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;

    if (!d.active) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - d.startY) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      d.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setSwiping(true);
    }
    setDragX(dx);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    if (!d.active) return;

    setSwiping(false);
    const dx = e.clientX - d.startX;
    if (!cancelled && Math.abs(dx) >= TOAST_SWIPE_THRESHOLD) {
      setSwipedOut(dx > 0 ? 1 : -1);
      toastStore.dismiss(item.id, "swipe");
    } else {
      setDragX(0);
    }
  };

  const cardStyle = {
    "--toast-x": swipedOut ? `${swipedOut * 120}%` : `${dragX}px`,
    opacity: swiping ? Math.max(0.35, 1 - Math.abs(dragX) / 240) : undefined,
  } as CSSProperties;

  return (
    <li
      className="toast-item"
      data-state={item.state}
      data-swiping={swiping || undefined}
      data-swiped={swipedOut !== 0 || undefined}
      inert={closing}
    >
      <div className="toast-clip">
        <div className="pb-2.5">
          <div
            role={assertive ? "alert" : "status"}
            aria-atomic="true"
            aria-busy={item.variant === "loading" || undefined}
            data-toast-id={item.id}
            style={cardStyle}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            className={cn(
              "toast-card relative flex w-full items-start gap-3 overflow-hidden rounded-xl border px-4 py-3.5 text-sm",
              "shadow-[0_12px_32px_-12px_rgb(0_0_0/0.35),0_2px_6px_-2px_rgb(0_0_0/0.12)]",
              item.dismissible && "select-none sm:select-auto",
              style.card,
            )}
          >
            {icon && (
              <span className={cn("mt-px shrink-0", style.icon)}>{icon}</span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2 font-semibold leading-5">
                <div className="min-w-0 wrap-break-word">{item.title}</div>
                {item.count > 1 && (
                  <span
                    key={item.count}
                    className="toast-count shrink-0 rounded-full bg-current/10 px-1.5 text-[11px] leading-5 tabular-nums"
                  >
                    {"\u00D7"}
                    {item.count}
                  </span>
                )}
              </div>

              {item.description && (
                <div className="mt-0.5 leading-5 opacity-80 wrap-break-word">
                  {item.description}
                </div>
              )}

              {item.action && (
                <button
                  type="button"
                  onClick={runAction}
                  className="mt-2.5 rounded-md border border-current/25 px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-current/10 focus-visible:outline-current"
                >
                  {item.action.label}
                </button>
              )}
            </div>

            {item.dismissible && (
              <button
                type="button"
                onClick={close}
                aria-label={t("common.toast.dismiss")}
                className="-mr-1.5 -mt-1 shrink-0 cursor-pointer rounded-md p-1.5 opacity-60 transition hover:bg-current/10 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-current"
              >
                <CloseIcon className="size-4" />
              </button>
            )}

            {timed && !closing && (
              <span
                key={item.version}
                aria-hidden="true"
                className={cn(
                  "toast-progress absolute inset-x-0 bottom-0 h-0.75",
                  style.progress,
                )}
                style={
                  { "--toast-duration": `${item.duration}ms` } as CSSProperties
                }
              />
            )}
          </div>
        </div>
      </div>
    </li>
  );
};

export default ToastItem;
