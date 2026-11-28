import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import { PAGE_GUTTER } from "@/components/layout/layout";
import NotificationBell from "@/components/layout/NotificationBell";
import ScreenSearch from "@/components/layout/ScreenSearch";
import Avatar from "@/components/ui/Avatar";
import { ChevronRightIcon, MenuIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { findNavItem } from "@/utils/navigation.utils";
import { type FC } from "react";
import { Link, useLocation } from "react-router-dom";

interface TopbarProps {
  onMenu: () => void;
}

const Topbar: FC<TopbarProps> = ({ onMenu }) => {
  const { session } = useAuth();
  const { pathname } = useLocation();
  const current = findNavItem(pathname);

  return (
    <header
      className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className={`flex h-16 items-center gap-3 ${PAGE_GUTTER}`}>
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover-invert lg:hidden"
        >
          <MenuIcon />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex items-center gap-2 text-sm">
            <li className="hidden shrink-0 items-center gap-2 text-secondary-text md:flex">
              {current?.groupTitle ?? "Workspace"}
              <ChevronRightIcon className="size-3.5" />
            </li>
            <li
              aria-current="page"
              className="truncate font-medium text-foreground"
            >
              {current?.label ?? "Page not found"}
            </li>
          </ol>
        </nav>

        <ScreenSearch />
        <span
          aria-hidden="true"
          className="hidden h-6 w-px bg-border md:block"
        />

        <div className="hidden md:block">
          <ThemeIconButton />
        </div>

        <NotificationBell />

        {session && (
          <Link
            to={APP_ROUTES.settings}
            aria-label="Account settings"
            className="shrink-0 rounded-full"
          >
            <Avatar name={session.user.name} size="sm" />
          </Link>
        )}
      </div>
    </header>
  );
};

export default Topbar;
