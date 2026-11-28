import NotificationList from "@/features/notifications/components/NotificationList";
import { BellIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { getActivityRoute } from "@/features/dashboard/utils";
import { useNotifications } from "@/hooks/useNotifications";
import { useEffect, useRef, useState, type FC } from "react";
import { Link, useNavigate } from "react-router-dom";

const NotificationBell: FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (
          event.target instanceof Node &&
          !rootRef.current?.contains(event.target)
        ) {
          setOpen(false);
        }
      },
      { signal: controller.signal },
    );

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") setOpen(false);
      },
      { signal: controller.signal },
    );

    return () => controller.abort();
  }, [open]);

  const selectNotification = (item: (typeof notifications)[number]) => {
    markRead(item.id);
    setOpen(false);
    navigate(getActivityRoute(item) ?? APP_ROUTES.tasks);
  };

  return (
    <div ref={rootRef}>
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover-invert"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-0.5 min-w-5 rounded-full bg-notification-badge px-1 text-center text-[10px] font-bold leading-5 text-notification-badge-foreground ring-2 ring-notification-badge-ring"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Notifications"
          className="absolute right-3 top-full z-50 mt-1 w-[calc(100%-1.5rem)] max-w-sm overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              Notifications
            </h2>
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={markAllRead}
              className="-mr-2 shrink-0 rounded-md px-2 py-1 text-xs font-medium text-secondary-text transition-colors hover-invert disabled:pointer-events-none disabled:opacity-50"
            >
              Mark read
            </button>
          </header>

          <div className="max-h-[min(60vh,24rem)] overflow-y-auto overscroll-contain">
            <NotificationList
              items={notifications.slice(0, 3)}
              onSelect={selectNotification}
            />
          </div>

          <footer className="border-t border-border px-4 py-2 text-right">
            <Link
              to={APP_ROUTES.notifications}
              onClick={() => setOpen(false)}
              className="-mr-2 inline-flex rounded-md px-2 py-1 text-sm font-medium text-foreground transition-colors hover-invert"
            >
              View all
            </Link>
          </footer>
        </section>
      )}
    </div>
  );
};

export default NotificationBell;
