import { STATUS_INVOICE_RETURN_PRESENTATION } from "@/components/modal/invoiceModal/constants";
import type { ReturnCreditModalProps } from "@/components/modal/invoiceModal/types";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import Badge from "@/components/ui/Badge";
import FileUploadField from "@/components/ui/FileUploadField";
import { AlertIcon } from "@/components/ui/icons";
import TextField from "@/components/ui/TextField";
import { MAX_FILE_SIZE } from "@/constants/file";
import { useId, useState, type FC, type SyntheticEvent } from "react";

const ReturnCreditModal: FC<ReturnCreditModalProps> = ({
  returnCase,
  onClose,
  onRaiseQuery,
  onSubmitCreditNote,
}) => {
  const formId = useId();
  const [view, setView] = useState<"details" | "credit-note">("details");
  const [creditNoteNumber, setCreditNoteNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [document, setDocument] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const status = STATUS_INVOICE_RETURN_PRESENTATION[returnCase.status];
  const canSubmitCreditNote = returnCase.status === "awaiting_response";

  const closeIfIdle = () => {
    if (!busy) onClose();
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setError("");

    const cleanNumber = creditNoteNumber.trim();
    const cleanAmount = amount.trim();
    const parsedAmount = Number(cleanAmount);

    if (!canSubmitCreditNote) {
      setError("This return case is no longer accepting a credit note.");
      return;
    }

    if (!cleanNumber || cleanNumber.length > 60) {
      setError("Enter a credit note number of up to 60 characters.");
      return;
    }

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(cleanAmount) ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      parsedAmount > Number.MAX_SAFE_INTEGER
    ) {
      setError("Enter a valid credit amount greater than zero.");
      return;
    }

    if (!document) {
      setError("Choose the credit note document.");
      return;
    }

    if (document.size > MAX_FILE_SIZE || fileError) {
      setError(fileError || "Choose a file smaller than 10 MB.");
      return;
    }

    setBusy(true);

    try {
      await onSubmitCreditNote({
        supplierCreditNoteNumber: cleanNumber,
        amount: parsedAmount,
        document,
      });
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The credit note could not be submitted. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const title =
    view === "details"
      ? "Return and quality discrepancy"
      : "Submit credit note";

  return (
    <Modal
      open
      onClose={closeIfIdle}
      ariaLabel={title}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title={title}
        eyebrow="Supplier workspace"
        size="lg"
        onClose={closeIfIdle}
        footer={
          view === "details" ? (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "raise-query",
                  type: "button",
                  variant: "secondary",
                  label: "Dispute / ask a question",
                  disabled: busy,
                  onClick: onRaiseQuery,
                },
                {
                  id: "submit-credit-note",
                  type: "button",
                  label:
                    returnCase.status === "under_review"
                      ? "Credit note under review"
                      : returnCase.status === "resolved"
                        ? "Case resolved"
                        : "Submit credit note",
                  disabled: !canSubmitCreditNote || busy,
                  onClick: () => {
                    setError("");
                    setView("credit-note");
                  },
                },
              ]}
            />
          ) : (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "back",
                  type: "button",
                  variant: "secondary",
                  label: "Back",
                  disabled: busy,
                  onClick: () => {
                    setError("");
                    setFileError("");
                    setView("details");
                  },
                },
                {
                  id: "submit",
                  type: "submit",
                  form: formId,
                  label: "Submit credit note",
                  disabled: busy,
                  loading: busy,
                },
              ]}
            />
          )
        }
      >
        {view === "details" ? (
          <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <p className="min-w-0 flex-1 basis-40 wrap-break-word font-semibold text-foreground">
                {returnCase.id}
              </p>
              <Badge tone={status.tone} dot className="shrink-0">
                {status.label}
              </Badge>
            </div>

            <h3 className="wrap-break-word font-semibold text-foreground">
              {returnCase.reason} · {returnCase.itemSummary}
            </h3>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
              <div className="min-w-0">
                <dt className="text-sm text-secondary-text">Purchase order</dt>
                <dd className="mt-1 wrap-break-word">
                  {returnCase.purchaseOrderId || "Not provided"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-sm text-secondary-text">
                  Rejected quantity
                </dt>
                <dd className="mt-1 wrap-break-word">
                  {Number.isFinite(returnCase.rejectedQuantity)
                    ? `${returnCase.rejectedQuantity} ${returnCase.unit}`
                    : "Not provided"}
                </dd>
              </div>
            </dl>

            <div className="flex items-start gap-3 rounded-lg border border-caution-border bg-caution-surface p-3 sm:p-4">
              <AlertIcon className="mt-0.5 size-5 shrink-0 text-caution-foreground" />
              <p className="min-w-0 wrap-break-word text-sm text-caution-foreground">
                {returnCase.description || "Return details are not available."}
              </p>
            </div>
          </div>
        ) : (
          <ModalFormShell
            id={formId}
            onSubmit={handleSubmit}
            error={error}
            busy={busy}
            noValidate
          >
            <p className="wrap-break-word text-sm text-secondary-text">
              Credit note against {returnCase.id}. ARB finance will validate the
              adjustment.
            </p>

            <fieldset
              disabled={busy}
              className="min-w-0 space-y-4 border-0 p-0"
            >
              <TextField
                label="Supplier credit note number *"
                value={creditNoteNumber}
                maxLength={60}
                autoComplete="off"
                onChange={(event) => setCreditNoteNumber(event.target.value)}
              />

              <TextField
                label="Credit amount (INR) *"
                type="text"
                inputMode="decimal"
                value={amount}
                placeholder="0.00"
                onChange={(event) => setAmount(event.target.value)}
              />

              <FileUploadField
                label="Credit note document"
                value={document}
                disabled={busy}
                onChange={(file) => {
                  setFileError(
                    file && file.size > MAX_FILE_SIZE
                      ? "Choose a file smaller than 10 MB."
                      : "",
                  );
                  setDocument(file && file.size > MAX_FILE_SIZE ? null : file);
                }}
              />

              {fileError && (
                <p role="alert" className="text-sm text-danger">
                  {fileError}
                </p>
              )}
            </fieldset>
          </ModalFormShell>
        )}
      </ModalLayout>
    </Modal>
  );
};

export default ReturnCreditModal;
