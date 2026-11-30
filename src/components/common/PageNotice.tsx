import { cn } from "@/utils/cn";
import type { ComponentType, FC, ReactNode, SVGProps } from "react";

type PageNoticeTone = "default" | "success";

interface PageNoticeProps {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  children: ReactNode;
  tone?: PageNoticeTone;
  className?: string;
}

const TONES: Record<PageNoticeTone, string> = {
  default: "text-secondary-text",
  success:
    "rounded-lg border border-success-border bg-success-surface px-4 py-3 text-success-foreground",
};

const ICON_TONES: Record<PageNoticeTone, string> = {
  default: "text-secondary-text",
  success: "text-success-icon",
};

const PageNotice: FC<PageNoticeProps> = ({
  icon: Icon,
  children,
  tone = "default",
  className,
}) => (
  <div
    role="note"
    className={cn(
      "flex items-start gap-3 text-sm leading-5",
      TONES[tone],
      className,
    )}
  >
    {Icon && (
      <Icon
        aria-hidden="true"
        className={cn("size-5 shrink-0", ICON_TONES[tone])}
      />
    )}
    <div className="min-w-0">{children}</div>
  </div>
);

export default PageNotice;
