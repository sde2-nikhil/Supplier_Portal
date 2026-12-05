import AttachmentList from "@/components/common/AttachmentList";
import DetailField from "@/components/common/DetailField";
import DownloadButton from "@/components/common/DownloadButton";
import Button from "@/components/ui/Button";
import {
  DELIVERY_TERM_OPTIONS,
  PAYMENT_TERM_OPTIONS,
} from "@/features/rfq/constants";
import QuoteTotals from "@/features/rfq/components/QuoteTotals";
import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type { RfqItem, RfqQuoteValues } from "@/features/rfq/types";
import {
  buildQuotationDocument,
  calculateQuoteTotals,
  downloadQuotation,
  getLatestRevision,
  getOptionLabel,
} from "@/features/rfq/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { downloadFile, printTextDocument } from "@/utils/download.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

interface RfqQuoteSummaryProps {
  rfq: RfqItem;
  delay?: number;
}

const Terms: FC<{ quote: RfqQuoteValues; currency: string }> = ({
  quote,
  currency,
}) => (
  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
    <DetailField
      label="Unit rate"
      value={formatCurrency(Number(quote.unitRate), currency)}
    />
    <DetailField
      label="Lead time"
      value={quote.leadTimeDays ? `${quote.leadTimeDays} days` : undefined}
    />
    <DetailField
      label="Valid until"
      value={quote.validUntil ? formatDate(quote.validUntil) : undefined}
    />
    <DetailField
      label="Payment terms"
      value={getOptionLabel(PAYMENT_TERM_OPTIONS, quote.paymentTerms)}
    />
    <DetailField
      label="Delivery terms"
      value={getOptionLabel(DELIVERY_TERM_OPTIONS, quote.deliveryTerms)}
    />
    {quote.notes && (
      <DetailField
        label="Notes"
        value={<span className="whitespace-pre-line">{quote.notes}</span>}
        className="sm:col-span-2"
      />
    )}
  </dl>
);

const RfqQuoteSummary: FC<RfqQuoteSummaryProps> = ({ rfq, delay }) => {
  const latest = getLatestRevision(rfq);
  const isDraftOnly = !latest && rfq.status === "draft" && rfq.quote;
  const quote = latest?.quote ?? rfq.quote;
  if (!quote) return null;

  const totals = latest?.totals ?? calculateQuoteTotals(quote, rfq.quantity);

  return (
    <RfqSectionCard
      title={
        isDraftOnly
          ? "Saved draft"
          : `Your quotation · Revision ${latest?.revision}`
      }
      description={
        isDraftOnly
          ? "Not visible to the buyer until you submit."
          : `Submitted ${formatIstDateTime(latest?.submittedAt)}`
      }
      delay={delay}
      actions={
        latest && (
          <>
            <Button
              variant="ghost"
              className="hidden sm:inline-flex"
              onClick={() =>
                printTextDocument(
                  `${rfq.id} quotation`,
                  buildQuotationDocument(rfq, latest),
                )
              }
            >
              Print
            </Button>
            <DownloadButton
              label="Download quotation"
              onDownload={() => downloadQuotation(rfq, latest)}
            />
          </>
        )
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-5">
          <Terms quote={quote} currency={rfq.currency} />
          {quote.attachments.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">
                Your documents
              </p>
              <AttachmentList
                files={quote.attachments}
                onDownload={(file) =>
                  file.file ? downloadFile(file.file) : false
                }
              />
            </div>
          )}
        </div>
        <div className="rounded-xl bg-hover p-4">
          <QuoteTotals
            totals={totals}
            currency={rfq.currency}
            taxRate={quote.taxRate}
          />
        </div>
      </div>
    </RfqSectionCard>
  );
};

export default RfqQuoteSummary;
