import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import {
  SUPPORT_DOCUMENT_RULES,
  SUPPORT_LIMITS,
} from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type { SupportReplyValues } from "@/features/support/types";
import {
  downloadSupportDocument,
  validateReply,
} from "@/features/support/utils";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import {
  useCallback,
  useState,
  type FC,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";

export const SUPPORT_REPLY_INPUT_ID = "support-reply-message";

const EMPTY: SupportReplyValues = { message: "", documents: [] };

interface SupportReplyComposerProps {
  awaitingReply: boolean;
  busy: boolean;
  disabled: boolean;
  onSend: (values: SupportReplyValues) => Promise<boolean>;
}

const SupportReplyComposer: FC<SupportReplyComposerProps> = ({
  awaitingReply,
  busy,
  disabled,
  onSend,
}) => {
  const [values, setValues] = useState<SupportReplyValues>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const onBusyChange = useCallback((value: boolean) => setUploading(value), []);

  const dirty = values.message.trim().length > 0 || values.documents.length > 0;
  const guard = useUnsavedChangesGuard(dirty && !busy);

  const submit = async (event?: SyntheticEvent) => {
    event?.preventDefault();
    if (busy || disabled) return;
    if (uploading) {
      setError("Wait for uploads to finish.");
      return;
    }
    const errors = validateReply(values);
    if (errors.message) {
      setError(errors.message);
      document.getElementById(SUPPORT_REPLY_INPUT_ID)?.focus();
      return;
    }
    if (await onSend(values)) {
      setValues(EMPTY);
      setError(null);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Reply to ARB support"
      className="space-y-3 border-t border-border pt-5"
    >
      <TextAreaField
        id={SUPPORT_REPLY_INPUT_ID}
        label={awaitingReply ? "Your answer *" : "Add a message"}
        rows={4}
        maxLength={SUPPORT_LIMITS.maxMessage}
        showCount
        value={values.message}
        disabled={busy || disabled}
        aria-invalid={Boolean(error)}
        placeholder={
          awaitingReply
            ? "Answer ARB's question — include document numbers where you can."
            : "Add details, a correction or a question for the support team."
        }
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          const message = event.target.value;
          setValues((current) => ({ ...current, message }));
          setError(null);
        }}
        className="scroll-mt-36"
      />
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}

      <AttachmentUploader
        label="Attach files (optional)"
        value={values.documents}
        onChange={(documents) =>
          setValues((current) => ({ ...current, documents }))
        }
        upload={supportTicketsService.uploadDocument}
        rules={SUPPORT_DOCUMENT_RULES}
        disabled={busy || disabled}
        onBusyChange={onBusyChange}
        onDownload={downloadSupportDocument}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="hidden text-xs text-secondary-text sm:block">
          Press Ctrl + Enter to send
        </p>
        <Button type="submit" loading={busy} disabled={disabled || uploading}>
          <SendIcon className="size-4" />
          {uploading ? "Uploading…" : awaitingReply ? "Send answer" : "Send"}
        </Button>
      </div>

      <LeaveConfirmDialog
        open={guard.blocked}
        onStay={guard.stay}
        onLeave={guard.leave}
        title="Discard your message?"
        description="What you typed hasn't been sent and will be lost."
        note="Nothing has been sent yet."
      />
    </form>
  );
};

export default SupportReplyComposer;
