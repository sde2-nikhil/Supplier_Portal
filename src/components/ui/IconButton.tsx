import type { ComponentProps, FC } from "react";
import { cn } from "@/utils/cn";

interface IconButtonProps extends ComponentProps<"button"> {
  icon: React.ReactNode;
}

const IconButton: FC<IconButtonProps> = ({
  icon,
  className,
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md",
        "text-secondary-text transition-colors",
        "hover:bg-hover hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
};

export default IconButton;
