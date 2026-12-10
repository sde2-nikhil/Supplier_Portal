import Badge from "@/components/ui/Badge";
import type { SupportTicketStatus } from "@/features/support/types";
import { getSupportStatusMeta } from "@/features/support/utils";
import { type FC } from "react";

const SupportStatusBadge: FC<{
  status: SupportTicketStatus;
  overdue?: boolean;
  className?: string;
}> = ({ status, overdue = false, className }) => {
  const meta = getSupportStatusMeta(status);
  return (
    <Badge tone={overdue ? "warning" : meta.tone} dot className={className}>
      {overdue ? "Support reply overdue" : meta.label}
    </Badge>
  );
};

export default SupportStatusBadge;
