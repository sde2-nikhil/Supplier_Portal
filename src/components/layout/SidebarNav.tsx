import NavIcon from "@/components/ui/NavIcon";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { useNavBadges } from "@/hooks/useNavBadges";
import { cn } from "@/utils/cn";
import { formatBadgeCount } from "@/utils/format.utils";
import { getVisibleNavGroups } from "@/utils/navigation.utils";
import { useMemo, type FC } from "react";
import { NavLink } from "react-router-dom";

interface SidebarNavProps {
  onNavigate?: () => void;
}

const SidebarNav: FC<SidebarNavProps> = ({ onNavigate }) => {
  const badges = useNavBadges();
  const { hasAccess } = useBrandAccess();
  const groups = useMemo(
    () => getVisibleNavGroups({ brandAccess: hasAccess }),
    [hasAccess],
  );

  return (
    <nav aria-label="Primary" className="space-y-6 px-3 py-4">
      {groups.map((group) => (
        <div key={group.id}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-text">
            {group.title}
          </p>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const badge = item.badge
                ? formatBadgeCount(badges[item.badge])
                : null;

              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "group flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                        isActive
                          ? "inverted font-semibold"
                          : "text-secondary-text hover-invert",
                      )
                    }
                  >
                    <NavIcon name={item.icon} className="size-5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                    {badge && (
                      <span
                        className="inverted rounded-md px-1.5 py-0.5 text-xs font-medium"
                        aria-label={`${badge} pending`}
                      >
                        {badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export default SidebarNav;
