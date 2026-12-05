import type { RfqFilter } from "@/features/rfq/types";
import { cn } from "@/utils/cn";
import { formatCount } from "@/utils/format.utils";
import { type FC } from "react";

export interface RfqSummaryItem {
  id: string;
  label: string;
  value: number;
  filter?: RfqFilter;
  highlight?: boolean;
}

interface RfqSummaryStripProps {
  items: readonly RfqSummaryItem[];
  activeFilter: RfqFilter;
  onSelect: (filter: RfqFilter) => void;
}

const RfqSummaryStrip: FC<RfqSummaryStripProps> = ({
  items,
  activeFilter,
  onSelect,
}) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {items.map((item, index) => {
      const filter = item.filter;
      const active =
        filter !== undefined && filter !== "all" && activeFilter === filter;
      const Tag = filter ? "button" : "div";
      return (
        <Tag
          key={item.id}
          {...(filter
            ? {
                type: "button" as const,
                "aria-pressed": active,
                onClick: () => onSelect(active ? "all" : filter),
              }
            : {})}
          style={{ animationDelay: `${index * 50}ms` }}
          className={cn(
            "animate-fade-up rounded-xl border p-4 text-left transition-[border-color,box-shadow,transform] duration-200",
            filter &&
              "hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            active
              ? "inverted border-primary shadow-md"
              : "border-border bg-surface",
          )}
        >
          <span
            className={cn(
              "block text-xs",
              active ? "opacity-80" : "text-secondary-text",
            )}
          >
            {item.label}
          </span>
          <span className="mt-1 flex items-center gap-2 text-2xl font-semibold tabular-nums">
            {formatCount(item.value)}
            {item.highlight && item.value > 0 && (
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-danger motion-safe:animate-pulse"
              />
            )}
          </span>
        </Tag>
      );
    })}
  </div>
);

export default RfqSummaryStrip;
