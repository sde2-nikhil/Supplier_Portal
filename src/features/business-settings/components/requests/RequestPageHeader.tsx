import RecordPageHeader from "@/components/record/RecordPageHeader";
import Badge from "@/components/ui/Badge";
import RequestStatusBadge from "@/features/business-settings/components/requests/RequestStatusBadge";
import { REQUEST_KIND_LABELS } from "@/features/business-settings/requestConstants";
import type { BusinessRequest } from "@/features/business-settings/types";
import { formatDate } from "@/utils/format.utils";
import { type FC, type ReactNode } from "react";

interface RequestPageHeaderProps {
  record: BusinessRequest;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const RequestPageHeader: FC<RequestPageHeaderProps> = ({
  record,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={record.title}
    reference={record.id}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <RequestStatusBadge request={record} />
        <Badge>{REQUEST_KIND_LABELS[record.kind]}</Badge>
        <span>Raised {formatDate(record.createdAt)}</span>
      </>
    }
  />
);

export default RequestPageHeader;
