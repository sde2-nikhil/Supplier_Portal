import BackButton from "@/components/common/BackButton";
import { type FC, type ReactNode } from "react";

export interface RecordPageHeaderProps {
  eyebrow: string;
  title: string;
  reference: string;
  meta?: ReactNode;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const RecordPageHeader: FC<RecordPageHeaderProps> = ({
  eyebrow,
  title,
  reference,
  meta,
  backTo,
  backLabel,
  actions,
}) => {
  return (
    <div className="space-y-4">
      <BackButton fallback={backTo} label={backLabel} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
            {eyebrow}
          </p>
          <h1
            className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            style={{ viewTransitionName: "record-title" }}
          >
            {title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-secondary-text">
            <span className="font-medium text-foreground">{reference}</span>
            {meta && <span aria-hidden="true">·</span>}
            {meta}
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
};

export default RecordPageHeader;
