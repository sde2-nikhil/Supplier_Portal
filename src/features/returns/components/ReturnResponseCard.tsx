import AttachmentList from "@/components/common/AttachmentList";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import { TRANSPORT_OPTIONS } from "@/features/purchase-order/constants";
import { optionLabel } from "@/features/purchase-order/utils";
import type { ReturnCase } from "@/features/returns/types";
import {
  dispositionLabel,
  downloadReturnDocument,
  hasGoodsAtBuyer,
} from "@/features/returns/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { type FC } from "react";

const CREDIT_BADGE = {
  submitted: { label: "With finance", tone: "info" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Returned", tone: "danger" },
} as const;

interface ReturnResponseCardProps {
  record: ReturnCase;
  delay?: number;
}

const ReturnResponseCard: FC<ReturnResponseCardProps> = ({ record, delay }) => {
  const { response, creditNote, dispute, replacement } = record;
  if (!response && !creditNote && !dispute && !replacement) return null;

  const download = (file: Parameters<typeof downloadReturnDocument>[1]) =>
    downloadReturnDocument(record, file);

  return (
    <RecordSectionCard
      id="return-response"
      title="Your response"
      delay={delay}
      className={
        record.status === "correction_required"
          ? "border-danger-border"
          : undefined
      }
    >
      <div className="space-y-6">
        {dispute && (
          <div className="space-y-3">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
              Dispute
              <Badge
                tone={
                  dispute.outcome === "withdrawn"
                    ? "success"
                    : dispute.outcome === "upheld"
                      ? "danger"
                      : "info"
                }
                dot
              >
                {dispute.outcome === "withdrawn"
                  ? "Accepted — claim withdrawn"
                  : dispute.outcome === "upheld"
                    ? "Rejected — claim upheld"
                    : "Buyer reviewing"}
              </Badge>
            </h3>
            <p className="wrap-break-word text-sm text-foreground">
              {dispute.reason}
            </p>
            <AttachmentList files={dispute.documents} onDownload={download} />
            {dispute.buyerNote && (
              <RecordCallout
                tone={dispute.outcome === "withdrawn" ? "success" : "danger"}
                title="ARB quality replied"
                meta={dispute.decidedAt && formatIstDateTime(dispute.decidedAt)}
              >
                {dispute.buyerNote}
              </RecordCallout>
            )}
          </div>
        )}

        {response && (
          <div className={dispute ? "border-t border-border pt-5" : undefined}>
            <h3 className="text-sm font-semibold text-foreground">
              Settlement you chose
            </h3>
            <RecordFacts
              className="mt-3"
              items={[
                {
                  label: "Resolution",
                  value:
                    response.resolution === "credit_note"
                      ? "Credit note"
                      : "Replacement goods",
                },
                {
                  label: "Rejected goods",
                  value: hasGoodsAtBuyer(record.reason)
                    ? dispositionLabel(response.disposition)
                    : "None at the buyer (short shipment)",
                },
                { label: "Chosen", value: formatIstDateTime(response.at) },
                { label: "Note to buyer", value: response.note, wide: true },
              ]}
            />
          </div>
        )}

        {creditNote && (
          <div className="space-y-3 border-t border-border pt-5">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
              Credit note {creditNote.number}
              <Badge tone={CREDIT_BADGE[creditNote.status].tone} dot>
                {CREDIT_BADGE[creditNote.status].label}
              </Badge>
            </h3>
            <RecordFacts
              items={[
                {
                  label: "Amount",
                  value: formatCurrency(creditNote.amount, record.currency),
                },
                { label: "Dated", value: formatDate(creditNote.date) },
                {
                  label: "Sent",
                  value: formatIstDateTime(creditNote.submittedAt),
                },
                {
                  label: "Reviewed",
                  value: creditNote.reviewedAt
                    ? formatIstDateTime(creditNote.reviewedAt)
                    : null,
                },
                { label: "Note", value: creditNote.note, wide: true },
              ]}
            />
            <AttachmentList
              files={creditNote.documents}
              onDownload={download}
            />
            {creditNote.status === "rejected" && creditNote.rejectionReason && (
              <RecordCallout tone="danger" title="Why finance returned it">
                {creditNote.rejectionReason}
              </RecordCallout>
            )}
            {record.rejectedCreditNoteNumbers.length > 0 && (
              <p className="text-xs text-secondary-text">
                Rejected numbers (can't be reused):{" "}
                {record.rejectedCreditNoteNumbers.join(", ")}
              </p>
            )}
          </div>
        )}

        {replacement && (
          <div className="border-t border-border pt-5">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
              Replacement shipment
              <Badge tone={replacement.receivedAt ? "success" : "info"} dot>
                {replacement.receivedAt ? "Received" : "In transit"}
              </Badge>
            </h3>
            <RecordFacts
              className="mt-3"
              items={[
                {
                  label: "Quantity",
                  value: formatQuantity(replacement.quantity, record.unit),
                },
                {
                  label: "Transport",
                  value: `${optionLabel(TRANSPORT_OPTIONS, replacement.transportMode)} · ${replacement.carrier}`,
                },
                { label: "Tracking", value: replacement.trackingReference },
                {
                  label: "Dispatch",
                  value: formatDate(replacement.dispatchDate),
                },
                {
                  label: replacement.receivedAt ? "Received" : "Expected",
                  value: replacement.receivedAt
                    ? formatIstDateTime(replacement.receivedAt)
                    : formatDate(replacement.expectedArrivalDate),
                },
                { label: "Note", value: replacement.note, wide: true },
              ]}
            />
          </div>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default ReturnResponseCard;
