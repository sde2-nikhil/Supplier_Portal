import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface ModalProductSummaryProps {
  title: string;
  details: ReactNode;
  icon?: ReactNode;
  value?: ReactNode;
  variant?: "default" | "success";
}

const ModalProductSummary: FC<ModalProductSummaryProps> = ({
  title,
  details,
  icon,
  value,
  variant = "default",
}) => {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 sm:p-3",
        variant === "success"
          ? "border-success-border bg-success-surface"
          : "border-border bg-background",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {icon}
        <div className="min-w-0">
          <p
            className={cn(
              "font-medium",
              variant === "success"
                ? "text-success-foreground"
                : "text-foreground",
            )}
          >
            {title}
          </p>
          <div className="mt-1 wrap-break-word text-sm text-secondary-text">
            {details}
          </div>
        </div>
      </div>

      {value != null && (
        <p className="shrink-0 font-semibold tabular-nums">{value}</p>
      )}
    </div>
  );
};

export default ModalProductSummary;
