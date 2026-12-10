import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  SUPPORT_CATEGORY_OPTIONS,
  SUPPORT_DOCUMENT_RULES,
  SUPPORT_LIMITS,
  SUPPORT_PRIORITY_OPTIONS,
  SUPPORT_TEAMS,
} from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  CreateSupportTicketValues,
  SupportTicket,
} from "@/features/support/types";
import {
  downloadSupportDocument,
  getSupportStatusMeta,
  validateCreateTicket,
} from "@/features/support/utils";
import { getSupportTicketPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { Link } from "react-router-dom";

interface CreateSupportTicketFormProps {
  initial: CreateSupportTicketValues;
  existing: readonly SupportTicket[];
  presetRef: string;
  relatedPath: string | null;
  onCancel: () => void;
  onReload: () => void;
  onCreated: (ticket: SupportTicket) => void;
}

const CreateSupportTicketForm: FC<CreateSupportTicketFormProps> = ({
  initial,
  existing,
  presetRef,
  relatedPath,
  onCancel,
  onReload,
  onCreated,
}) => {
  const form = usePoActionForm<CreateSupportTicketValues>(initial, "ticket");
  const { values, errors, update } = form;

  const duplicate = useMemo(() => {
    const ref = values.relatedDocument.trim().toLocaleLowerCase();
    if (!ref) return null;
    return (
      existing.find(
        (ticket) =>
          ticket.status !== "closed" &&
          ticket.relatedDocument?.trim().toLocaleLowerCase() === ref,
      ) ?? null
    );
  }, [existing, values.relatedDocument]);

  const handleSubmit = (allowNavigation: () => void) => {
    const result: { ticket?: SupportTicket } = {};
    form.submit(
      validateCreateTicket,
      async (current) => {
        const sameRef =
          current.relatedDocument.trim().toLocaleLowerCase() ===
          presetRef.toLocaleLowerCase();
        result.ticket = await supportTicketsService.createTicket(
          current,
          sameRef ? relatedPath : null,
        );
      },
      () => {
        allowNavigation();
        if (result.ticket) onCreated(result.ticket);
      },
    );
  };

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Raise ticket"
      submitIcon={<SendIcon className="size-4" />}
      footerNote={`Goes to ${SUPPORT_TEAMS[values.category]}`}
      leaveTitle="Discard this ticket?"
      onSubmit={handleSubmit}
    >
      {duplicate && (
        <RecordCallout
          tone="warning"
          title={`You already have a ticket on ${duplicate.relatedDocument}`}
          meta={`${duplicate.id} · ${getSupportStatusMeta(duplicate.status).label}`}
        >
          <Link
            to={getSupportTicketPath(duplicate.id)}
            viewTransition
            className="font-medium underline underline-offset-2"
          >
            Continue in {duplicate.id}
          </Link>{" "}
          to keep everything in one conversation, or raise a new one below.
        </RecordCallout>
      )}

      <RecordSectionCard title="What do you need help with?" delay={1}>
        <div className="grid gap-5 sm:grid-cols-2">
          <RecordField
            id="ticket-subject"
            error={errors.subject}
            className="sm:col-span-2"
          >
            <TextField
              label="Subject *"
              value={values.subject}
              maxLength={SUPPORT_LIMITS.maxSubject}
              disabled={form.busy}
              placeholder="e.g. Payment not received for PO-2026-0842"
              onChange={(event) => update("subject", event.target.value)}
            />
          </RecordField>

          <RecordField
            id="ticket-category"
            label="Category *"
            error={errors.category}
          >
            <FilterSelect
              value={values.category}
              onChange={(value) => update("category", value)}
              options={SUPPORT_CATEGORY_OPTIONS}
              label="Ticket category"
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>

          <RecordField
            id="ticket-relatedDocument"
            error={errors.relatedDocument}
            hint="PO, invoice, shipment, return or statement number"
          >
            <TextField
              label="Related document"
              value={values.relatedDocument}
              maxLength={SUPPORT_LIMITS.maxRelated}
              disabled={form.busy}
              placeholder="e.g. PO-2026-0842"
              onChange={(event) =>
                update("relatedDocument", event.target.value)
              }
            />
          </RecordField>

          <RecordField id="ticket-priority" className="sm:col-span-2">
            <RecordChoiceCards
              label="How urgent is it?"
              columns={3}
              value={values.priority}
              options={SUPPORT_PRIORITY_OPTIONS}
              disabled={form.busy}
              onChange={(value) => update("priority", value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard
        title="Describe the problem"
        description="Include what you expected, what happened, and any dates or amounts."
        delay={2}
      >
        <div className="space-y-5">
          <RecordField id="ticket-message" error={errors.message}>
            <TextAreaField
              label="Message *"
              rows={6}
              maxLength={SUPPORT_LIMITS.maxMessage}
              showCount
              value={values.message}
              disabled={form.busy}
              placeholder="e.g. Payment for PO-2026-0842 was due on 2 Dec but hasn't reached our account."
              onChange={(event) => update("message", event.target.value)}
            />
          </RecordField>
          <RecordField id="ticket-documents">
            <AttachmentUploader
              label="Screenshots or documents (optional)"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={supportTicketsService.uploadDocument}
              rules={SUPPORT_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={downloadSupportDocument}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default CreateSupportTicketForm;
