import type { RecordFact } from "@/components/record/types";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface RecordFactsProps {
  items: readonly RecordFact[];
  className?: string;
}

const isEmpty = (value: RecordFact["value"]) =>
  value === null || value === undefined || value === "";

const RecordFacts: FC<RecordFactsProps> = ({ items, className }) => {
  return (
    <dl className={cn("grid gap-x-6 gap-y-4 sm:grid-cols-2", className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className={cn("min-w-0", item.wide && "sm:col-span-2")}
        >
          <dt className="text-xs text-secondary-text">{item.label}</dt>
          <dd className="mt-1 wrap-break-word text-sm text-foreground">
            {isEmpty(item.value) ? (
              <span className="text-secondary-text">—</span>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default RecordFacts;
