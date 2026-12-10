import RecordPageHeader from "@/components/record/RecordPageHeader";
import Badge from "@/components/ui/Badge";
import SupportStatusBadge from "@/features/support/components/SupportStatusBadge";
import type { SupportTicket } from "@/features/support/types";
import {
  categoryLabel,
  getSupportPermissions,
  priorityLabel,
} from "@/features/support/utils";
import { type FC, type ReactNode } from "react";

interface SupportPageHeaderProps {
  record: SupportTicket;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const SupportPageHeader: FC<SupportPageHeaderProps> = ({
  record,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={record.subject || "Untitled ticket"}
    reference={record.id}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <SupportStatusBadge
          status={record.status}
          overdue={getSupportPermissions(record).responseOverdue}
        />
        <Badge tone="neutral">{categoryLabel(record.category)}</Badge>
        {record.priority !== "normal" && (
          <Badge tone={record.priority === "urgent" ? "danger" : "amber"}>
            {priorityLabel(record.priority)} priority
          </Badge>
        )}
        {record.escalation && record.status !== "closed" && (
          <Badge tone="attention">Escalated</Badge>
        )}
      </>
    }
  />
);

export default SupportPageHeader;
