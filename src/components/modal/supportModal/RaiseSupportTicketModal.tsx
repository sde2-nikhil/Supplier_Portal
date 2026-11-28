import { LABEL, RS_GRID, STACK } from "@/components/modal/constants";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import { CATEGORY_OPTIONS } from "@/components/modal/supportModal/constants";
import type { RaiseSupportTicketModalProps } from "@/components/modal/supportModal/types";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import { SendIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { MAX_FILE_SIZE } from "@/constants/file";
import type { SupportTicketCategory } from "@/features/support/types";
import {
  useEffect,
  useId,
  useState,
  type FC,
  type SyntheticEvent,
} from "react";

const RaiseSupportTicketModal: FC<RaiseSupportTicketModalProps> = ({
  open,
  onClose,
  onSubmit,
  eyebrow = "Supplier workspace",
  title = "Raise a support ticket",
  description = "Tell us what you need help with.",
  initialSubject = "",
  initialCategory = "order",
  initialRelatedDocument = "",
}) => {
  const formId = useId();
  const [subject, setSubject] = useState(initialSubject);
  const [category, setCategory] =
    useState<SupportTicketCategory>(initialCategory);
  const [relatedDocument, setRelatedDocument] = useState(
    initialRelatedDocument,
  );
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentError, setAttachmentError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;

    setSubject(initialSubject);
    setCategory(initialCategory);
    setRelatedDocument(initialRelatedDocument);
    setMessage("");
    setAttachment(null);
    setAttachmentError("");
    setError("");
  }, [open, initialSubject, initialCategory, initialRelatedDocument]);

  const closeIfIdle = () => {
    if (!busy) onClose();
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setError("");

    const cleanSubject = subject.trim();
    const cleanRelatedDocument = relatedDocument.trim();
    const cleanMessage = message.trim();

    if (!cleanSubject || cleanSubject.length > 120) {
      setError("Enter a subject of up to 120 characters.");
      return;
    }

    if (!CATEGORY_OPTIONS.some((option) => option.value === category)) {
      setError("Choose a valid ticket category.");
      return;
    }

    if (cleanRelatedDocument.length > 100) {
      setError("The related document must be 100 characters or fewer.");
      return;
    }

    if (!cleanMessage || cleanMessage.length > 2000) {
      setError("Enter a message of up to 2,000 characters.");
      return;
    }

    if (attachmentError) {
      setError(attachmentError);
      return;
    }

    setBusy(true);

    try {
      await onSubmit({
        subject: cleanSubject,
        category,
        relatedDocument: cleanRelatedDocument,
        message: cleanMessage,
        attachment,
      });
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The support ticket could not be created. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={closeIfIdle}
      ariaLabel={title}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title={title}
        eyebrow={eyebrow}
        size="lg"
        onClose={closeIfIdle}
        footer={
          <ModalFooterActions
            alignment="right"
            actions={[
              {
                id: "cancel",
                type: "button",
                variant: "secondary",
                label: "Cancel",
                disabled: busy,
                onClick: closeIfIdle,
              },
              {
                id: "create-ticket",
                type: "submit",
                form: formId,
                label: "Create ticket",
                icon: <SendIcon className="size-4" />,
                disabled: busy,
                loading: busy,
              },
            ]}
          />
        }
      >
        <ModalFormShell
          id={formId}
          onSubmit={handleSubmit}
          error={error}
          busy={busy}
          noValidate
          className="space-y-0"
        >
          <div className={STACK}>
            <p className="text-sm text-secondary-text">{description}</p>

            <fieldset disabled={busy} className={RS_GRID}>
              <TextField
                label="Subject *"
                value={subject}
                maxLength={120}
                required
                onChange={(event) => setSubject(event.target.value)}
                containerClassName="sm:col-span-2"
              />

              <div className="min-w-0">
                <label className={LABEL}>Category</label>
                <FilterSelect
                  value={category}
                  onChange={setCategory}
                  options={CATEGORY_OPTIONS}
                  label="Ticket category"
                  isIcon={false}
                  disabled={busy}
                />
              </div>

              <TextField
                label="Related document"
                value={relatedDocument}
                maxLength={100}
                placeholder="PO, invoice, shipment or statement"
                onChange={(event) => setRelatedDocument(event.target.value)}
              />

              <TextAreaField
                label="Message *"
                value={message}
                maxLength={2000}
                rows={4}
                required
                placeholder="Include references and describe your question"
                onChange={(event) => setMessage(event.target.value)}
                containerClassName="sm:col-span-2"
              />
            </fieldset>

            <FileUploadField
              label="Optional supporting evidence"
              value={attachment}
              disabled={busy}
              onChange={(file) => {
                setAttachment(file);
                setAttachmentError(
                  file && file.size > MAX_FILE_SIZE
                    ? "Choose a file smaller than 10 MB."
                    : "",
                );
              }}
            />

            {attachmentError && (
              <p role="alert" className="-mt-1 text-sm text-danger">
                {attachmentError}
              </p>
            )}
          </div>
        </ModalFormShell>
      </ModalLayout>
    </Modal>
  );
};

export default RaiseSupportTicketModal;
