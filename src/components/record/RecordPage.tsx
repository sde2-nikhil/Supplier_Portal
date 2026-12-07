import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface RecordPageProps {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}

const RecordPage: FC<RecordPageProps> = ({ children, narrow, className }) => {
  return (
    <div
      className={cn(
        "record-page mx-auto space-y-6",
        narrow ? "max-w-4xl" : PAGE_MAX_WIDTH,
        className,
      )}
    >
      {children}
    </div>
  );
};

export default RecordPage;
