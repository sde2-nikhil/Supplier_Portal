import {
  INVOICE_ACTIVITY_PATTERN,
  INVOICE_NOTE_MAX,
  INVOICE_STATUS_META,
} from "@/features/invoice/constants";
import type {
  InvoiceFormValues,
  InvoicePermissions,
  InvoiceStatus,
  InvoiceView,
} from "@/features/invoice/types";
import type {
  FieldErrors,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  getPoPermissions,
  validateInvoice,
} from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  buildDatedFileName,
  buildTextDocument,
  downloadCsv,
  downloadFile,
  downloadTextFile,
  sanitizeFileName,
} from "@/utils/download.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import type { UploadedFile } from "@/types/upload.types";

/* ------------------------------------------------------------------ */
/* Ids: one invoice per purchase order, so the id is derived from it.  */
/* ------------------------------------------------------------------ */

export const toInvoiceId = (poId: string) =>
  poId.startsWith("PO-") ? `INV-${poId.slice(3)}` : `INV-${poId}`;

export const toPurchaseOrderId = (invoiceId: string) =>
  invoiceId.startsWith("INV-") ? `PO-${invoiceId.slice(4)}` : invoiceId;

export const getInvoiceStatus = (po: PurchaseOrderItem): InvoiceStatus => {
  const invoice = po.invoice!;
  if (po.payment?.paidAt) return "paid";
  if (invoice.status === "approved") return "payment_scheduled";
  if (invoice.status === "rejected") return "correction_required";
  if (invoice.status === "withdrawn") return "withdrawn";
  return "under_review";
};

export const toInvoiceView = (po: PurchaseOrderItem): InvoiceView | null =>
  po.invoice
    ? {
        id: toInvoiceId(po.id),
        po,
        invoice: po.invoice,
        status: getInvoiceStatus(po),
      }
    : null;

export const getInvoiceStatusMeta = (status: InvoiceStatus) =>
  INVOICE_STATUS_META[status];

/* ------------------------------------------------------------------ */
/* Permissions                                                         */
/* ------------------------------------------------------------------ */

export const getInvoicePermissions = (
  view: InvoiceView,
  now: number = Date.now(),
): InvoicePermissions => {
  const po = getPoPermissions(view.po, now);
  const reopenable =
    view.status === "correction_required" || view.status === "withdrawn";

  let lockedReason: string | undefined;
  if (reopenable && po.invoiceDeadlinePassed)
    lockedReason = `The invoice window closed on ${formatIstDateTime(po.invoiceDeadline)}. Ask the buyer's finance team to reopen it before you re-issue.`;
  else if (reopenable && po.needsRejectionDecision)
    lockedReason =
      "Some goods were rejected in quality check. Choose a replacement or credit note on the purchase order first.";

  return {
    po,
    canWithdraw: view.status === "under_review",
    canResubmit: reopenable && po.canSubmitInvoice,
    canRemind: po.paymentOverdue && po.canSendReminder,
    paymentOverdue: po.paymentOverdue,
    lockedReason,
  };
};

export const getInvoiceNextSteps = (
  view: InvoiceView,
  permissions: InvoicePermissions,
): string[] => {
  const { po } = view;
  switch (view.status) {
    case "under_review":
      return [
        "Finance matches the PO, the GRN and your invoice.",
        "If it matches, they approve it and schedule payment.",
        "If not, it comes back here with the reason — re-issue with a new number.",
      ];
    case "correction_required":
    case "withdrawn":
      return permissions.canResubmit
        ? [
            "Fix the invoice in your accounting system.",
            "Re-issue it with a new invoice number (the old one can't be reused).",
            `Submit before ${formatIstDateTime(permissions.po.invoiceDeadline)}.`,
          ]
        : [
            permissions.lockedReason ?? "Re-issuing is locked right now.",
            "Contact the buyer's finance team if you need more time.",
          ];
    case "payment_scheduled":
      return permissions.paymentOverdue
        ? [
            "The due date has passed.",
            "Send a reminder — finance gets the invoice and due date by email.",
            "Raise a support ticket if it stays unpaid.",
          ]
        : [
            `Payment is due on ${po.payment ? formatDate(po.payment.dueDate) : "the due date"}.`,
            "You'll get a payment advice with the bank reference.",
          ];
    case "paid":
      return [
        "Download the payment advice for your records.",
        "Reconcile it with your bank statement.",
      ];
  }
};

export const getInvoiceActivity = (view: InvoiceView) =>
  view.po.activity.filter((entry) =>
    INVOICE_ACTIVITY_PATTERN.test(entry.title),
  );

export const getInvoiceProgress = (view: InvoiceView) => {
  const steps = ["Submitted", "Reviewed", "Approved", "Paid"];
  switch (view.status) {
    case "under_review":
      return { steps, current: 1, failed: false };
    case "correction_required":
      return { steps, current: 1, failed: true, label: "Returned" };
    case "withdrawn":
      return { steps, current: 0, failed: true, label: "Withdrawn" };
    case "payment_scheduled":
      return { steps, current: 3, failed: false };
    case "paid":
      return { steps, current: steps.length, failed: false };
  }
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export const getUsedInvoiceNumbers = (
  orders: readonly PurchaseOrderItem[],
): Map<string, string> => {
  const used = new Map<string, string>();
  for (const po of orders) {
    for (const number of po.rejectedInvoiceNumbers)
      used.set(number.toLowerCase(), po.id);
    if (po.invoice && po.invoice.status !== "withdrawn")
      used.set(po.invoice.number.toLowerCase(), po.id);
  }
  return used;
};

export const validateInvoiceForm = (
  values: InvoiceFormValues,
  po: PurchaseOrderItem,
  permissions: PoPermissions,
  usedNumbers: ReadonlyMap<string, string>,
): FieldErrors<InvoiceFormValues> => {
  const errors: FieldErrors<InvoiceFormValues> = validateInvoice(
    values,
    po,
    permissions.billableAmount,
  );
  const number = values.number.trim().toLowerCase();
  const usedOn = usedNumbers.get(number);
  if (!errors.number && usedOn) {
    errors.number =
      usedOn === po.id
        ? "This number was already used on this order. Issue a new one."
        : `This number is already used on ${usedOn}.`;
  }
  if (values.note.trim().length > INVOICE_NOTE_MAX)
    errors.note = `Keep the note under ${INVOICE_NOTE_MAX} characters.`;
  return errors;
};

/* ------------------------------------------------------------------ */
/* Sorting, search, downloads                                          */
/* ------------------------------------------------------------------ */

const STATUS_PRIORITY: Record<InvoiceStatus, number> = {
  correction_required: 0,
  withdrawn: 1,
  payment_scheduled: 2,
  under_review: 3,
  paid: 4,
};

export const sortInvoices = (a: InvoiceView, b: InvoiceView) =>
  STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] ||
  b.invoice.submittedAt.localeCompare(a.invoice.submittedAt);

export const matchesInvoiceSearch = (view: InvoiceView, query: string) =>
  !query ||
  [
    view.id,
    view.invoice.number,
    view.po.id,
    view.po.product,
    view.po.inspection?.grnNumber ?? "",
    ...view.po.rejectedInvoiceNumbers,
  ].some((text) => text.toLocaleLowerCase().includes(query));

export const downloadInvoiceSummary = (view: InvoiceView) => {
  const { po, invoice } = view;
  return downloadTextFile(
    buildTextDocument(`Invoice ${invoice.number}`, [
      {
        rows: [
          ["Reference", view.id],
          ["Purchase order", po.id],
          ["Buyer", po.buyer],
          ["Product", po.product],
          ["GRN", po.inspection?.grnNumber ?? ""],
          ["Invoice date", formatDate(invoice.date)],
          ["Amount", formatCurrency(invoice.amount, po.currency)],
          ["Submitted", formatIstDateTime(invoice.submittedAt)],
          ["Status", getInvoiceStatusMeta(view.status).label],
          ["Returned because", invoice.rejectionReason ?? ""],
          ["Previous numbers", po.rejectedInvoiceNumbers.join(", ")],
          ["Note to finance", invoice.note ?? ""],
        ],
      },
      {
        heading: "Payment",
        rows: [
          ["Due date", po.payment ? formatDate(po.payment.dueDate) : ""],
          [
            "Paid on",
            po.payment?.paidAt ? formatIstDateTime(po.payment.paidAt) : "",
          ],
          ["Bank reference", po.payment?.reference ?? ""],
        ],
      },
    ]),
    `${sanitizeFileName(invoice.number)}-summary.txt`,
  );
};

export const downloadInvoiceDocument = (
  view: InvoiceView,
  file: UploadedFile,
) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample document "${file.name}" for invoice ${view.invoice.number}.\r\nThe real file is served by the invoices API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const exportInvoicesCsv = (views: readonly InvoiceView[]) =>
  downloadCsv(
    [
      [
        "Invoice number",
        "Reference",
        "Purchase order",
        "Invoice date",
        "Amount",
        "Currency",
        "Status",
        "Due date",
        "Paid on",
        "Bank reference",
      ],
      ...views.map((view) => [
        view.invoice.number,
        view.id,
        view.po.id,
        formatDate(view.invoice.date),
        view.invoice.amount,
        view.po.currency,
        getInvoiceStatusMeta(view.status).label,
        view.po.payment ? formatDate(view.po.payment.dueDate) : "",
        view.po.payment?.paidAt ? formatDate(view.po.payment.paidAt) : "",
        view.po.payment?.reference ?? "",
      ]),
    ],
    buildDatedFileName("invoices", "csv"),
  );
