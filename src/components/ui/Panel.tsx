import { cn } from "@/utils/cn";
import { type ComponentProps, type FC } from "react";

interface PanelProps extends ComponentProps<"div"> {}

const Panel: FC<PanelProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Panel;
