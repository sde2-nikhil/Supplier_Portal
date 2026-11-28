import { cn } from "@/utils/cn";
import { Link, type LinkProps } from "react-router-dom";

const TextLink = ({ className, ...props }: LinkProps) => {
  return (
    <Link
      className={cn(
        "font-semibold text-foreground underline underline-offset-2 hover:opacity-80",
        className,
      )}
      {...props}
    />
  );
};

export default TextLink;
