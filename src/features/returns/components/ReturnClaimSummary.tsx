import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { ReturnCase } from "@/features/returns/types";
import { getClaimValue, reasonLabel } from "@/features/returns/utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

interface ReturnClaimSummaryProps {
  record: ReturnCase;
}

const ReturnClaimSummary: FC<ReturnClaimSummaryProps> = ({ record }) => (
  <RecordSectionCard title="The claim" bodyClassName="space-y-4">
    <RecordFacts
      className="sm:grid-cols-3"
      items={[
        { label: "Reason", value: reasonLabel(record.reason) },
        {
          label: "Quantity",
          value: formatQuantity(record.quantity, record.unit),
        },
        {
          label: "Claim value",
          value: (
            <span className="font-semibold tabular-nums">
              {formatCurrency(getClaimValue(record), record.currency)}
            </span>
          ),
        },
      ]}
    />
    <p className="line-clamp-3 wrap-break-word text-sm text-secondary-text">
      {record.description}
    </p>
  </RecordSectionCard>
);

export default ReturnClaimSummary;
