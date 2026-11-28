import { cn } from "@/utils/cn";
import { useLayoutEffect, useRef } from "react";

export interface StatusTab<T extends string> {
  value: T;
  label: string;
  count?: number;
  disabled?: boolean;
}

interface StatusTabsProps<T extends string> {
  label: string;
  tabs: readonly StatusTab<T>[];
  value: T;
  onChange: (value: T) => void;
}

const StatusTabs = <T extends string>({
  label,
  tabs,
  value,
  onChange,
}: StatusTabsProps<T>) => {
  const tabsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = tabsRef.current;
    const selectedTab = container?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );

    if (
      !container ||
      !selectedTab ||
      container.scrollWidth <= container.clientWidth
    ) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const tabRect = selectedTab.getBoundingClientRect();

    if (
      tabRect.left >= containerRect.left &&
      tabRect.right <= containerRect.right
    ) {
      return;
    }

    const targetLeft =
      container.scrollLeft +
      tabRect.left -
      containerRect.left -
      (container.clientWidth - selectedTab.offsetWidth) / 2;

    container.scrollTo({
      left: Math.max(
        0,
        Math.min(targetLeft, container.scrollWidth - container.clientWidth),
      ),
      behavior: "smooth",
    });
  }, [value]);

  return (
    <div
      ref={tabsRef}
      className="status-tabs-scroll overflow-x-auto overflow-y-hidden border-b border-border"
      role="group"
      aria-label={label}
    >
      <div className="flex min-w-max gap-6">
        {tabs.map((tab) => {
          const selected = tab.value === value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={selected}
              disabled={tab.disabled}
              onClick={() => onChange(tab.value)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 border-b-2 px-1 text-sm transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                selected
                  ? "border-primary text-foreground"
                  : "border-transparent text-secondary-text hover:text-foreground",
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="inverted rounded-md px-1.5 py-0.5 text-xs font-medium">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTabs;
