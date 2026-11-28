import { ArrowLeftIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface BackLinkProps {
  to: string;
  children?: ReactNode;
  className?: string;
  replace?: boolean;
}

const BackLink: FC<BackLinkProps> = ({
  to,
  children = "Back to home",
  className,
  replace,
}) => {
  return (
    <Link
      to={to}
      replace={replace}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm",
        "text-secondary-text transition-colors hover-invert",
        className,
      )}
    >
      <ArrowLeftIcon className="size-4" />
      {children}
    </Link>
  );
};

export default BackLink;
