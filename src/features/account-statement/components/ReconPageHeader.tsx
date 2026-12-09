import RecordPageHeader from "@/components/record/RecordPageHeader";
import Badge from "@/components/ui/Badge";
import ReconStatusBadge from "@/features/account-statement/components/ReconStatusBadge";
import type { Reconciliation } from "@/features/account-statement/types";
import {
  formatPeriod,
  getReconPermissions,
  reconTitle,
} from "@/features/account-statement/utils";
import { type FC, type ReactNode } from "react";

interface ReconPageHeaderProps {
  record: Reconciliation;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const ReconPageHeader: FC<ReconPageHeaderProps> = ({
  record,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={reconTitle(record)}
    reference={`${record.id} · ${record.companyName}`}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <ReconStatusBadge
          status={record.status}
          overdue={getReconPermissions(record).deadlinePassed}
        />
        <Badge tone="neutral">
          {formatPeriod(record.periodFrom, record.periodTo)}
        </Badge>
      </>
    }
  />
);

export default ReconPageHeader;
