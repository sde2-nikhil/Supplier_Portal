import { PROFILE_SECTIONS } from "@/features/user-profile/constants";
import type { ProfileSectionId } from "@/features/user-profile/types";
import { cn } from "@/utils/cn";
import { useEffect, useRef, type FC } from "react";

interface ProfileSectionNavProps {
  active: ProfileSectionId;
  onSelect: (id: ProfileSectionId) => void;
}

const ProfileSectionNav: FC<ProfileSectionNavProps> = ({
  active,
  onSelect,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(
      `[data-section="${active}"]`,
    );
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({
      left: chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav aria-label="Profile sections" className="min-w-0 lg:sticky lg:top-36">
      <div
        ref={stripRef}
        className="status-tabs-scroll -mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1 sm:-mx-5 sm:px-5 lg:hidden"
      >
        {PROFILE_SECTIONS.map((section) => {
          const isActive = section.id === active;
          return (
            <button
              key={section.id}
              type="button"
              data-section={section.id}
              aria-current={isActive ? "true" : undefined}
              onClick={() => onSelect(section.id)}
              className={cn(
                "inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors duration-200",
                isActive
                  ? "inverted border-primary font-semibold"
                  : "border-border bg-surface text-secondary-text hover:text-foreground",
              )}
            >
              <section.icon className="size-4" />
              {section.label}
            </button>
          );
        })}
      </div>

      <ul className="hidden space-y-1 rounded-xl border border-border bg-surface p-2 lg:block">
        {PROFILE_SECTIONS.map((section) => {
          const isActive = section.id === active;
          return (
            <li key={section.id}>
              <button
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => onSelect(section.id)}
                className={cn(
                  "relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-[background-color,color] duration-200",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  isActive
                    ? "inverted font-semibold"
                    : "text-secondary-text hover:bg-hover hover:text-foreground",
                )}
              >
                <section.icon className="size-4 shrink-0" />
                <span className="truncate">{section.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default ProfileSectionNav;
