import { cn } from "@/utils/cn";
import { type FC } from "react";

interface DividerProps {
  label?: string;
  className?: string;
}

const Divider: FC<DividerProps> = ({ label, className }) => {
  return (
    <div
      role="separator"
      className={cn(
        "flex items-center gap-3 text-xs text-muted-text",
        className,
      )}
    >
      <span className="h-px flex-1 bg-border" />
      {label && <span>{label}</span>}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
};

export default Divider;
