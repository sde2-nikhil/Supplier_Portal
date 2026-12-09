import AttachmentList from "@/components/common/AttachmentList";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import ButtonLink from "@/components/ui/ButtonLink";
import TextLink from "@/components/ui/TextLink";
import { RETURN_REASON_HINTS } from "@/features/returns/constants";
import type { ReturnCase } from "@/features/returns/types";
import {
  downloadReturnDocument,
  getClaimValue,
  reasonLabel,
} from "@/features/returns/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getPurchaseOrderDetailsPath } from "@/utils/routes";
import { type FC } from "react";

interface ReturnClaimCardProps {
  record: ReturnCase;
  delay?: number;
}

const ReturnClaimCard: FC<ReturnClaimCardProps> = ({ record, delay }) => {
  const poPath = getPurchaseOrderDetailsPath(record.purchaseOrderId);

  return (
    <RecordSectionCard
      id="return-claim"
      title="What was reported"
      description={RETURN_REASON_HINTS[record.reason]}
      delay={delay}
      actions={
        <ButtonLink to={poPath} variant="secondary" viewTransition>
          Open order
        </ButtonLink>
      }
    >
      <div className="space-y-5">
        <p className="wrap-break-word rounded-xl bg-hover p-4 text-sm text-foreground">
          {record.description || "No description was given."}
        </p>

        <RecordFacts
          items={[
            {
              label: "Purchase order",
              value: (
                <TextLink to={poPath} viewTransition>
                  {record.purchaseOrderId}
                </TextLink>
              ),
            },
            { label: "Goods receipt", value: record.grnNumber },
            { label: "Reason", value: reasonLabel(record.reason) },
            {
              label: "Quantity",
              value: formatQuantity(record.quantity, record.unit),
            },
            {
              label: "Unit price",
              value: formatCurrency(record.unitPrice, record.currency),
            },
            {
              label: `Claim value (incl. ${record.taxRate}% tax)`,
              value: (
                <span className="font-semibold tabular-nums">
                  {formatCurrency(getClaimValue(record), record.currency)}
                </span>
              ),
            },
            {
              label: "Raised",
              value: `${formatIstDateTime(record.raisedAt)} · ${
                record.raisedBy === "buyer" ? record.buyer : "by you"
              }`,
            },
            { label: "Response due", value: formatDate(record.respondBy) },
          ]}
        />

        <div>
          <h3 className="text-xs font-medium text-secondary-text">Evidence</h3>
          <AttachmentList
            className="mt-2"
            files={record.evidence}
            onDownload={(file) => downloadReturnDocument(record, file)}
            emptyText="No evidence attached."
          />
        </div>
      </div>
    </RecordSectionCard>
  );
};

export default ReturnClaimCard;
