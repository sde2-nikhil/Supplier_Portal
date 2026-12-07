import CurrencyTag from "@/components/common/CurrencyTag";
import DeadlineChip from "@/components/common/DeadlineChip";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RfqStatusBadge from "@/features/rfq/components/RfqStatusBadge";
import type { RfqItem, RfqPermissions } from "@/features/rfq/types";
import { type FC, type ReactNode } from "react";

interface RfqPageHeaderProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  now: number;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const COUNTDOWN_STATUSES = [
  "awaiting_quote",
  "draft",
  "submitted",
  "under_review",
];

const RfqPageHeader: FC<RfqPageHeaderProps> = ({
  rfq,
  permissions,
  now,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={rfq.requirement}
    reference={rfq.id}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <RfqStatusBadge status={permissions.displayStatus} />
        {COUNTDOWN_STATUSES.includes(rfq.status) && (
          <DeadlineChip deadline={permissions.deadline} now={now} />
        )}
        <CurrencyTag currency={rfq.currency} />
      </>
    }
  />
);

export default RfqPageHeader;
