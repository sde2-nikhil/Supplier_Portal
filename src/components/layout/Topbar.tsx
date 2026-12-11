import LanguageSelect from "@/components/common/LanguageSelect";
import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import { PAGE_GUTTER } from "@/components/layout/layout";
import NotificationBell from "@/components/layout/NotificationBell";
import ScreenSearch from "@/components/layout/ScreenSearch";
import Avatar from "@/components/ui/Avatar";
import { ChevronRightIcon, MenuIcon } from "@/assets/icons/icons";
import { APP_ROUTES } from "@/constants/routes";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import { useAuth } from "@/hooks/useAuth";
import { useFromState } from "@/hooks/useBackNavigation";
import { useStoredImage } from "@/hooks/useStoredImage";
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
  const fromState = useFromState();
  const avatar = useStoredImage(
    session ? IMAGE_STORAGE_KEYS.userAvatar(session.user.mobile) : null,
  );
  const onProfile = pathname === APP_ROUTES.profile;

  return (
    <header
      className="relative z-40 border-b border-border bg-surface/90 backdrop-blur"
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

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSelect />
          <ThemeIconButton />
        </div>

        <NotificationBell />

        {session && (
          <Link
            to={APP_ROUTES.profile}
            replace={onProfile}
            state={onProfile ? undefined : fromState}
            aria-label={`My profile, ${session.user.name}`}
            aria-current={onProfile ? "page" : undefined}
            title="My profile"
            className="shrink-0 rounded-full ring-offset-2 ring-offset-surface transition-shadow hover:ring-2 hover:ring-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-[current=page]:ring-2 aria-[current=page]:ring-foreground"
          >
            <Avatar name={session.user.name} src={avatar.src} size="sm" />
          </Link>
        )}
      </div>
    </header>
  );
};

export default Topbar;
