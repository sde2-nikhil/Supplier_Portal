import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface CardShellProps {
  children: ReactNode;
  className?: string;
}

const CardShell: FC<CardShellProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        "@container min-w-0 rounded-xl border border-border bg-surface",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default CardShell;
