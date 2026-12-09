import AttachmentList from "@/components/common/AttachmentList";
import DownloadButton from "@/components/common/DownloadButton";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { InvoiceView } from "@/features/invoice/types";
import {
  downloadInvoiceDocument,
  downloadInvoiceSummary,
} from "@/features/invoice/utils";
import { type FC } from "react";

const InvoiceDocumentsCard: FC<{ view: InvoiceView; delay?: number }> = ({
  view,
  delay,
}) => (
  <RecordSectionCard
    title="Documents"
    delay={delay}
    actions={
      <DownloadButton
        label="Summary"
        onDownload={() => downloadInvoiceSummary(view)}
      />
    }
  >
    <AttachmentList
      files={view.invoice.documents}
      onDownload={(file) => downloadInvoiceDocument(view, file)}
      emptyText="No tax invoice attached."
    />
  </RecordSectionCard>
);

export default InvoiceDocumentsCard;
