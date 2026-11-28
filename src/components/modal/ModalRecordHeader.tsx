import Badge from "@/components/ui/Badge";
import type { ComponentProps, FC } from "react";

type BadgeTone = ComponentProps<typeof Badge>["tone"];

interface ModalRecordHeaderProps {
  title: string;
  statusLabel: string;
  statusTone: BadgeTone;
  subtitle?: string;
}

const ModalRecordHeader: FC<ModalRecordHeaderProps> = ({
  title,
  statusLabel,
  statusTone,
  subtitle,
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      <h3 className="font-semibold text-foreground">{title}</h3>
      {subtitle && (
        <p className="mt-1 wrap-break-word text-sm text-secondary-text">
          {subtitle}
        </p>
      )}
    </div>

    <Badge tone={statusTone} dot>
      {statusLabel}
    </Badge>
  </div>
);

export default ModalRecordHeader;
