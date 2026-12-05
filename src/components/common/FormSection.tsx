import Panel from "@/components/ui/Panel";
import { cn } from "@/utils/cn";
import { useId, type FC, type ReactNode } from "react";

interface FormSectionProps {
  step: number;
  title: string;
  description: string;
  complete?: boolean;
  className?: string;
  children: ReactNode;
}

const FormSection: FC<FormSectionProps> = ({
  step,
  title,
  description,
  complete = false,
  className,
  children,
}) => {
  const headingId = useId();

  return (
    <Panel
      role="group"
      aria-labelledby={headingId}
      className={cn("overflow-visible", className)}
    >
      <header className="flex items-start gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums transition-colors duration-300",
            complete
              ? "inverted border-primary"
              : "border-border bg-hover text-secondary-text",
          )}
        >
          {complete ? "✓" : step}
        </span>
        <div className="min-w-0">
          <h2
            id={headingId}
            className="text-base font-semibold text-foreground sm:text-lg"
          >
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-secondary-text">{description}</p>
        </div>
      </header>

      <div className="grid gap-x-5 gap-y-4 p-4 sm:grid-cols-2 sm:p-6">
        {children}
      </div>
    </Panel>
  );
};

export default FormSection;
