import { AlertIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface InvalidDateTransactionsNoticeProps {
  count: number;
  className?: string;
}

const InvalidDateTransactionsNotice: FC<InvalidDateTransactionsNoticeProps> = ({
  count,
  className,
}) => {
  if (count <= 0) return null;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2 rounded-lg border border-warning-border bg-warning-surface px-4 py-3 text-sm text-warning-foreground",
        className,
      )}
    >
      <AlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p className="min-w-0">
        {count} transaction{count === 1 ? " has" : "s have"} an invalid date and
        are excluded from this statement.
      </p>
    </div>
  );
};

export default InvalidDateTransactionsNotice;
