import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface RecordFieldProps {
  id: string;
  label?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

const RecordField: FC<RecordFieldProps> = ({
  id,
  label,
  error,
  hint,
  children,
  className,
}) => {
  return (
    <div id={id} className={cn("min-w-0 scroll-mt-36", className)}>
      {label && (
        <p className="mb-1.5 text-sm font-medium text-foreground">{label}</p>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-secondary-text">{hint}</p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export default RecordField;
