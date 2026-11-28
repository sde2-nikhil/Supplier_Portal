import DetailField from "@/components/common/DetailField";
import FieldLabel from "@/components/common/FieldLabel";
import PageNotice from "@/components/common/PageNotice";
import { RS_GRID, STACK } from "@/components/modal/constants";
import {
  STATUS_PRESENTATION,
  SUBMISSION_OPTIONS,
} from "@/components/modal/invoiceModal/constants";
import type {
  BusyAction,
  InvoiceWorkflowModalProps,
  View,
} from "@/components/modal/invoiceModal/types";
import { getErrorMessage } from "@/components/modal/invoiceModal/utils";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import Badge from "@/components/ui/Badge";
import DatePicker from "@/components/ui/DatePicker";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import {
  AlertIcon,
  ArrowRightIcon,
  ShieldIcon,
  UploadIcon,
} from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { MAX_INVOICE_NUMBER_LENGTH, MAX_NOTES_LENGTH } from "@/constants/app";
import { MAX_FILE_SIZE } from "@/constants/file";
import type { InvoiceSubmissionType } from "@/features/invoice/types";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  useId,
  useState,
  type FC,
  type ReactNode,
  type SyntheticEvent,
} from "react";

const InvoiceModal: FC<InvoiceWorkflowModalProps> = ({
  mode,
  invoice,
  invoices,
  purchaseOrders,
  onClose,
  onCreate,
  onUpdate,
  onViewStatement,
}) => {
  const { openSupportTicket } = useSupportTicketModal();
  const formId = useId();
  const [view, setView] = useState<View>(mode);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const busy = busyAction !== null;
  const today = getTodayIsoDate();

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [purchaseOrderId, setPurchaseOrderId] = useState(
    purchaseOrders[0]?.id ?? "",
  );
  const [amount, setAmount] = useState("");
  const [submissionType, setSubmissionType] =
    useState<InvoiceSubmissionType>("final");
  const [relatedReference, setRelatedReference] = useState("");
  const [notes, setNotes] = useState("");
  const [document, setDocument] = useState<File | null>(null);
  const [correctionSummary, setCorrectionSummary] = useState("");

  const closeIfIdle = () => {
    if (!busy) onClose();
  };

  const changeView = (nextView: View) => {
    setError("");
    setFileError("");
    setDocument(null);
    setCorrectionSummary("");
    setView(nextView);
  };

  const acceptFile = (
    file: File | null,
    setValue: (file: File | null) => void,
  ) => {
    setFileError("");

    if (file && file.size > MAX_FILE_SIZE) {
      setValue(null);
      setFileError("Choose a file smaller than 10 MB.");
      return;
    }

    setValue(file);
  };

  const handleCreate = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setError("");
    const cleanNumber = invoiceNumber.trim();
    const cleanAmount = amount.trim();
    const normalizedNumber = cleanNumber.toLocaleLowerCase();
    const parsedAmount = Number(cleanAmount);

    if (!cleanNumber || cleanNumber.length > MAX_INVOICE_NUMBER_LENGTH) {
      setError("Enter an invoice number no longer than 60 characters.");
      return;
    }

    if (
      invoices.some(
        (item) =>
          item.supplierInvoiceNumber.trim().toLocaleLowerCase() ===
          normalizedNumber,
      )
    ) {
      setError("An invoice with this supplier invoice number already exists.");
      return;
    }

    if (!purchaseOrders.some((order) => order.id === purchaseOrderId)) {
      setError("Select a valid purchase order.");
      return;
    }

    if (!isValidIsoDate(invoiceDate) || invoiceDate > today) {
      setError("Select a valid invoice date that is not in the future.");
      return;
    }

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(cleanAmount) ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      parsedAmount > Number.MAX_SAFE_INTEGER
    ) {
      setError("Enter a valid invoice total greater than zero.");
      return;
    }

    if (notes.length > MAX_NOTES_LENGTH) {
      setError("Notes to finance must be 2,000 characters or fewer.");
      return;
    }

    if (fileError) {
      setError(fileError);
      return;
    }

    setBusyAction("create");
    try {
      await onCreate({
        supplierInvoiceNumber: cleanNumber,
        invoiceDate,
        purchaseOrderId,
        amount: parsedAmount,
        submissionType,
        relatedReference: relatedReference.trim(),
        document,
        notes: notes.trim(),
      });
      onClose();
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "The invoice could not be submitted. Try again.",
        ),
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleUpdate = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !invoice) return;

    setError("");

    if (!document) {
      setError("Choose the corrected invoice document.");
      return;
    }

    const cleanSummary = correctionSummary.trim();
    if (!cleanSummary || cleanSummary.length > 1000) {
      setError("Enter a correction summary of up to 1,000 characters.");
      return;
    }

    setBusyAction("update");
    try {
      await onUpdate(invoice.id, {
        document,
        correctionSummary: cleanSummary,
      });
      onClose();
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "The corrected invoice could not be submitted. Try again.",
        ),
      );
    } finally {
      setBusyAction(null);
    }
  };

  const orderOptions = purchaseOrders.map((order) => ({
    value: order.id,
    label: order.id,
  }));

  const currentStatus = invoice
    ? STATUS_PRESENTATION[invoice.status]
    : undefined;

  const handleViewStatement = () => {
    if (busy) return;

    onClose();
    onViewStatement();
  };

  const details = (
    <div className="space-y-5 sm:space-y-6">
      {invoice ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h3 className="min-w-0 flex-1 basis-40 wrap-break-word font-semibold">
              {invoice.supplierInvoiceNumber || "Invoice number unavailable"}
            </h3>
            {currentStatus && (
              <Badge tone={currentStatus.tone} dot className="shrink-0">
                {currentStatus.label}
              </Badge>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
            <DetailField
              label="Submission reference"
              value={invoice.submissionReference || invoice.id}
            />
            <DetailField
              label="Purchase order"
              value={invoice.purchaseOrderId || "Not provided"}
            />
            <DetailField
              label="Invoice amount"
              value={
                invoice.amount == null
                  ? "Not available"
                  : formatCurrency(invoice.amount, invoice.currency || "INR")
              }
            />
            <DetailField
              label="Invoice date"
              value={formatDate(invoice.invoiceDate) || "Not provided"}
            />
            <DetailField
              label="Paid allocation"
              value={formatCurrency(
                invoice.paidAllocation ?? 0,
                invoice.currency || "INR",
              )}
            />
            <DetailField
              label="Bank confirmation"
              value={invoice.bankConfirmation || "Not available in demo"}
            />
          </dl>

          {invoice.status === "correction_required" && (
            <div className="flex items-start gap-3 rounded-lg border border-warning-border bg-warning-surface p-3 sm:p-4">
              <AlertIcon className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
              <div className="min-w-0">
                <p className="font-medium">Finance review note</p>
                <p className="mt-1 wrap-break-word text-sm">
                  {invoice.reviewNote ||
                    "Please attach the final invoice and resubmit it for review."}
                </p>
              </div>
            </div>
          )}
          <ol
            aria-label="Invoice processing status"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-success-surface px-3 py-3 text-xs text-success-foreground sm:gap-x-3 sm:px-4 sm:text-sm"
          >
            <li>1 · Submitted</li>
            <li aria-hidden="true">›</li>
            <li>2 · ARB review</li>
            <li aria-hidden="true">›</li>
            <li>3 · ERP posting</li>
          </ol>
        </>
      ) : (
        <PageNotice icon={AlertIcon}>
          Invoice details are unavailable. Close this window and try again.
        </PageNotice>
      )}
    </div>
  );

  const title =
    view === "create"
      ? "Submit supplier invoice"
      : view === "update"
        ? "Update invoice document"
        : "Invoice detail";

  let footer: ReactNode;

  if (view === "create") {
    footer = (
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
            id: "submit-invoice",
            type: "submit",
            form: formId,
            label: "Submit invoice",
            icon: <ArrowRightIcon className="size-4" />,
            disabled: busy || purchaseOrders.length === 0,
            loading: busyAction === "create",
          },
        ]}
      />
    );
  } else if (view === "update") {
    footer = (
      <ModalFooterActions
        alignment="right"
        actions={[
          {
            id: "back",
            type: "button",
            variant: "secondary",
            label: "Back",
            disabled: busy,
            onClick: () => changeView("details"),
          },
          {
            id: "resubmit",
            type: "submit",
            form: formId,
            label: "Resubmit for review",
            disabled: busy,
            loading: busyAction === "update",
          },
        ]}
      />
    );
  } else if (invoice) {
    footer = (
      <ModalFooterActions
        alignment="right"
        actions={[
          {
            id: "raise-query",
            type: "button",
            variant: "secondary",
            label: "Raise a query",
            disabled: busy,
            onClick: () => {
              if (!invoice) return;

              closeIfIdle();

              openSupportTicket({
                eyebrow: "Supplier workspace",
                title: "Account reconciliation query",
                description:
                  "Ask ARB finance to review a statement or payment discrepancy.",
                initialSubject: `Query about ${invoice.supplierInvoiceNumber}`,
                initialCategory: "invoice",
                initialRelatedDocument:
                  invoice.supplierInvoiceNumber || invoice.id,
              });
            },
          },
          invoice.status === "correction_required"
            ? {
                id: "update-document",
                type: "button",
                label: "Update document",
                icon: <UploadIcon className="size-4" />,
                onClick: () => changeView("update"),
              }
            : {
                id: "view-statement",
                type: "button",
                label: "View statement",
                icon: <ArrowRightIcon className="size-4" />,
                onClick: handleViewStatement,
              },
        ]}
      />
    );
  } else {
    footer = (
      <ModalFooterActions
        actions={[
          {
            id: "close",
            type: "button",
            variant: "secondary",
            label: "Close",
            onClick: closeIfIdle,
          },
        ]}
      />
    );
  }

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
        footer={footer}
      >
        {view === "details" && details}

        {view === "create" && (
          <ModalFormShell
            id={formId}
            onSubmit={handleCreate}
            error={error}
            busy={busy}
            noValidate
            className="space-y-0"
          >
            <div className={STACK}>
              <p className="text-sm text-secondary-text">
                Submit an invoice for review against a purchase order.
              </p>

              <fieldset disabled={busy} className={RS_GRID}>
                <TextField
                  label="Supplier invoice number *"
                  value={invoiceNumber}
                  maxLength={MAX_INVOICE_NUMBER_LENGTH}
                  autoComplete="off"
                  placeholder="e.g. VE/26-27/119"
                  onChange={(event) => setInvoiceNumber(event.target.value)}
                />

                <DatePicker
                  label="Invoice date *"
                  value={invoiceDate}
                  maxDate={today}
                  onChange={setInvoiceDate}
                />

                <div className="min-w-0">
                  <FieldLabel label="Purchase order *" />
                  <FilterSelect
                    value={purchaseOrderId}
                    onChange={setPurchaseOrderId}
                    options={orderOptions}
                    label="Purchase order"
                    isIcon={false}
                    disabled={busy || orderOptions.length === 0}
                  />
                  {orderOptions.length === 0 && (
                    <p className="mt-1 text-xs text-danger">
                      No purchase orders are available for invoicing.
                    </p>
                  )}
                </div>

                <TextField
                  label="Invoice total (INR) *"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  placeholder="0.00"
                  onChange={(event) => setAmount(event.target.value)}
                />

                <div className="min-w-0">
                  <FieldLabel label="Submission type" />
                  <FilterSelect
                    value={submissionType}
                    onChange={setSubmissionType}
                    options={SUBMISSION_OPTIONS}
                    label="Submission type"
                    isIcon={false}
                    disabled={busy}
                  />
                </div>

                <TextField
                  label="Related shipment / milestone"
                  value={relatedReference}
                  maxLength={100}
                  placeholder="Optional reference"
                  onChange={(event) => setRelatedReference(event.target.value)}
                />
              </fieldset>

              <FileUploadField
                label="Invoice document"
                value={document}
                disabled={busy}
                onChange={(file) => acceptFile(file, setDocument)}
              />
              {fileError && (
                <p role="alert" className="text-sm text-danger">
                  {fileError}
                </p>
              )}

              <TextAreaField
                label="Notes to finance"
                value={notes}
                maxLength={MAX_NOTES_LENGTH}
                rows={4}
                disabled={busy}
                onChange={(event) => setNotes(event.target.value)}
              />

              <PageNotice icon={ShieldIcon}>
                Submission enters ARB review. It does not create a posted
                accounting entry.
              </PageNotice>
            </div>
          </ModalFormShell>
        )}

        {view === "update" && invoice && (
          <ModalFormShell
            id={formId}
            onSubmit={handleUpdate}
            error={error}
            busy={busy}
            noValidate
            className="space-y-0"
          >
            <div className={STACK}>
              <p className="wrap-break-word text-sm text-secondary-text">
                {invoice.supplierInvoiceNumber} ·{" "}
                {invoice.reviewNote || "Please attach the corrected invoice."}
              </p>

              <FileUploadField
                label="Corrected final invoice"
                value={document}
                disabled={busy}
                onChange={(file) => acceptFile(file, setDocument)}
              />
              {fileError && (
                <p role="alert" className="text-sm text-danger">
                  {fileError}
                </p>
              )}

              <TextAreaField
                label="Correction summary *"
                value={correctionSummary}
                maxLength={1000}
                rows={4}
                disabled={busy}
                placeholder="Explain what was corrected"
                onChange={(event) => setCorrectionSummary(event.target.value)}
              />
            </div>
          </ModalFormShell>
        )}
      </ModalLayout>
    </Modal>
  );
};

export default InvoiceModal;
