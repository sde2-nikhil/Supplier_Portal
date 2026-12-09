import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { Reconciliation } from "@/features/account-statement/types";
import {
  formatPeriod,
  formatSigned,
  getReconPermissions,
} from "@/features/account-statement/utils";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

const ReconSummaryCard: FC<{ record: Reconciliation }> = ({ record }) => {
  const p = getReconPermissions(record);
  return (
    <RecordSectionCard title="The reconciliation">
      <RecordFacts
        className="sm:grid-cols-3"
        items={[
          {
            label: "Period",
            value: formatPeriod(record.periodFrom, record.periodTo),
          },
          {
            label: "Per ARB · per you",
            value: `${formatCurrency(record.arbBalance, record.currency)} · ${formatCurrency(record.supplierBalance, record.currency)}`,
          },
          {
            label: "Difference",
            value: (
              <span className="font-semibold tabular-nums">
                {formatSigned(p.difference, record.currency)}
              </span>
            ),
          },
        ]}
      />
    </RecordSectionCard>
  );
};

export default ReconSummaryCard;
