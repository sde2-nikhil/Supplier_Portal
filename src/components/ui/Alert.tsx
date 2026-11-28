import { AlertIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface AlertProps {
  tone?: "error" | "info";
  children: ReactNode;
  className?: string;
}

const Alert: FC<AlertProps> = ({ tone = "error", children, className }) => {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm",
        tone === "error"
          ? "border-danger/40 bg-danger/10 text-danger"
          : "border-border bg-hover text-secondary-text",
        className,
      )}
    >
      <AlertIcon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
};

export default Alert;
