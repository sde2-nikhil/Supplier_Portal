import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { SHIPMENT_LIMITS } from "@/features/shipment/constants";
import {
  getShipmentVersion,
  shipmentsService,
} from "@/features/shipment/shipments.service";
import type {
  CustomsResponseValues,
  ShipmentActionFormProps,
} from "@/features/shipment/types";
import {
  downloadShipmentDocument,
  validateCustomsResponse,
} from "@/features/shipment/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const CustomsResponseForm: FC<ShipmentActionFormProps> = ({
  view,
  onDone,
  onCancel,
  onReload,
}) => {
  const query = view.logistics.customsQuery!;
  const form = usePoActionForm<CustomsResponseValues>(
    { note: "", documents: [] },
    "customs",
  );
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Send to customs"
      submitIcon={<SendIcon className="size-4" />}
      footerNote="Goods stay on hold until customs accepts your reply."
      onSubmit={(allowNavigation) =>
        form.submit(
          validateCustomsResponse,
          (current) =>
            shipmentsService.respondToCustoms(
              view.id,
              current,
              getShipmentVersion(view),
            ),
          () => {
            allowNavigation();
            onDone(
              "Reply sent. The customs broker will review your documents.",
            );
          },
        )
      }
    >
      <RecordSectionCard
        title="What customs asked"
        description={`Raised ${formatIstDateTime(query.raisedAt)} at ${view.logistics.portOfDischarge ?? "the port"}`}
        className="border-danger-border"
      >
        <p className="text-sm text-foreground">{query.message}</p>
        <p className="mt-2 text-sm text-secondary-text">
          <span className="font-medium text-foreground">Requested: </span>
          {query.requestedDocuments}
        </p>
      </RecordSectionCard>

      <RecordSectionCard title="Your reply" delay={1}>
        <div className="space-y-5">
          <RecordField id="customs-documents" error={errors.documents}>
            <AttachmentUploader
              label="Documents *"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={shipmentsService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={(file) => downloadShipmentDocument(view, file)}
            />
          </RecordField>
          <RecordField id="customs-note" error={errors.note}>
            <TextAreaField
              label="Explanation *"
              rows={3}
              maxLength={SHIPMENT_LIMITS.maxReason}
              showCount
              placeholder="e.g. Corrected invoice attached; the packing list value was right."
              value={values.note}
              disabled={form.busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default CustomsResponseForm;
