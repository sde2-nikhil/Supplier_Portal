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
  className?: string;
}

const StatusTabs = <T extends string>({
  label,
  tabs,
  value,
  onChange,
  className,
}: StatusTabsProps<T>) => {
  const tabsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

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

  useLayoutEffect(() => {
    const list = listRef.current;
    const bar = indicatorRef.current;

    if (!list || !bar) return;

    const place = () => {
      const selected = list.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!selected) {
        bar.style.opacity = "0";
        return;
      }
      bar.style.opacity = "1";
      bar.style.width = `${selected.offsetWidth}px`;
      bar.style.transform = `translateX(${selected.offsetLeft}px)`;
    };

    place();
    const frame = window.requestAnimationFrame(() => {
      bar.dataset.ready = "true";
    });

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(list);

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [value, tabs]);

  return (
    <div
      ref={tabsRef}
      className={cn(
        "status-tabs-scroll overflow-x-auto overflow-y-hidden border-b border-border",
        className,
      )}
      role="group"
      aria-label={label}
    >
      <div ref={listRef} className="relative flex min-w-max gap-6">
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
                "inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-1 text-sm transition-colors duration-200 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                selected
                  ? "text-foreground"
                  : "text-secondary-text hover:text-foreground",
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  key={tab.count}
                  className="inverted rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums motion-safe:animate-fade-in"
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-0 rounded-full bg-primary opacity-0 data-[ready=true]:transition-[transform,width] data-[ready=true]:duration-300 data-[ready=true]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none!"
        />
      </div>
    </div>
  );
};

export default StatusTabs;
