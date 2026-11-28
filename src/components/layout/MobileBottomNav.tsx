import { MenuIcon } from "@/components/ui/icons";
import NavIcon from "@/components/ui/NavIcon";
import { MOBILE_TABS } from "@/constants/navigation";
import { useNavBadges } from "@/hooks/useNavBadges";
import { cn } from "@/utils/cn";
import { formatBadgeCount } from "@/utils/format.utils";
import { findNavItem } from "@/utils/navigation.utils";
import { type FC } from "react";
import { NavLink, useLocation } from "react-router-dom";

const tabClass =
  "relative flex h-14 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium";

interface MobileBottomNavProps {
  onMore: () => void;
}

const MobileBottomNav: FC<MobileBottomNavProps> = ({ onMore }) => {
  const badges = useNavBadges();
  const { pathname } = useLocation();
  const current = findNavItem(pathname);

  const moreActive =
    !!current && !MOBILE_TABS.some((tab) => tab.id === current.id);

  return (
    <nav
      aria-label="Mobile"
      data-pinned-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const badge = tab.badge ? formatBadgeCount(badges[tab.badge]) : null;

          return (
            <li key={tab.id}>
              <NavLink
                to={tab.path}
                end={tab.end}
                className={({ isActive }) =>
                  cn(
                    tabClass,
                    isActive ? "text-foreground" : "text-secondary-text",
                  )
                }
              >
                <NavIcon name={tab.icon} className="size-5" />
                {tab.label}
                {badge && (
                  <span
                    aria-label={`${badge} pending`}
                    className="absolute right-[22%] top-1.5 min-w-4 rounded-full bg-foreground px-1 text-center text-[10px] leading-4 text-background"
                  >
                    {badge}
                  </span>
                )}
              </NavLink>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onMore}
            aria-haspopup="dialog"
            className={cn(
              tabClass,
              moreActive ? "text-foreground" : "text-secondary-text",
            )}
          >
            <MenuIcon className="size-5" />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default MobileBottomNav;
