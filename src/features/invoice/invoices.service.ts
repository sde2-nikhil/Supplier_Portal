import { MAX_FILE_SIZE } from "@/constants/file";
import type {
  CreditNoteInput,
  InvoiceDocumentUpdateInput,
  InvoicePageData,
  InvoiceReturn,
  InvoiceSubmissionInput,
  SupplierInvoice,
} from "@/features/invoice/types";
import { INVOICE_PAGE_MOCK } from "@/mock/invoices.mock";

let invoiceRecords = INVOICE_PAGE_MOCK.invoices.map((invoice) => ({
  ...invoice,
}));

let returnRecords = INVOICE_PAGE_MOCK.returns.map((item) => ({ ...item }));

function delay<T>(value: T, delayMs = 300): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), delayMs);
  });
}

function snapshot(): InvoicePageData {
  return {
    invoices: invoiceRecords.map((invoice) => ({ ...invoice })),
    returns: returnRecords.map((item) => ({ ...item })),
  };
}

function getNextInvoiceId(): string {
  const currentYear = new Date().getFullYear();
  const maxNumber = invoiceRecords.reduce((max, invoice) => {
    const number = Number(invoice.id.split("-").pop());
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);

  return `INV-${currentYear}-${String(maxNumber + 1).padStart(4, "0")}`;
}

export const invoicesService = {
  getInvoicePage(signal?: AbortSignal): Promise<InvoicePageData> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }

      const timer = window.setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve(snapshot());
      }, 700);

      const onAbort = () => {
        window.clearTimeout(timer);
        reject(signal?.reason);
      };

      signal?.addEventListener("abort", onAbort, { once: true });
    });
  },

  getReturns(signal?: AbortSignal): Promise<InvoiceReturn[]> {
    return invoicesService
      .getInvoicePage(signal)
      .then((page) => page.returns);
  },

  async submitInvoice(input: InvoiceSubmissionInput): Promise<SupplierInvoice> {
    const cleanNumber = input.supplierInvoiceNumber.trim();
    const duplicate = invoiceRecords.some(
      (invoice) =>
        invoice.supplierInvoiceNumber.trim().toLocaleLowerCase() ===
        cleanNumber.toLocaleLowerCase(),
    );

    if (duplicate) {
      throw new Error(
        "An invoice with this supplier invoice number already exists.",
      );
    }

    if (!cleanNumber || !input.purchaseOrderId || input.amount <= 0) {
      throw new Error("Invoice details are incomplete or invalid.");
    }

    await delay(undefined);

    const invoice: SupplierInvoice = {
      id: getNextInvoiceId(),
      supplierInvoiceNumber: cleanNumber,
      purchaseOrderId: input.purchaseOrderId,
      invoiceDate: input.invoiceDate,
      amount: input.amount,
      currency: "INR",
      status: "under_review",
      submissionReference: `SUB-${Date.now()}`,
      paidAllocation: 0,
      submissionType: input.submissionType,
      relatedReference: input.relatedReference,
      notes: input.notes,
    };

    invoiceRecords = [invoice, ...invoiceRecords];
    return { ...invoice };
  },

  async updateInvoiceDocument(
    invoiceId: string,
    input: InvoiceDocumentUpdateInput,
  ): Promise<void> {
    const index = invoiceRecords.findIndex(
      (invoice) => invoice.id === invoiceId,
    );

    if (index < 0) {
      throw new Error(
        "This invoice could not be found. Refresh and try again.",
      );
    }

    if (invoiceRecords[index].status !== "correction_required") {
      throw new Error("This invoice no longer requires a document correction.");
    }

    if (!input.document || !input.correctionSummary.trim()) {
      throw new Error(
        "Choose a corrected document and add a correction summary.",
      );
    }

    await delay(undefined);

    invoiceRecords[index] = {
      ...invoiceRecords[index],
      status: "under_review",
      reviewNote: undefined,
    };
  },

  async submitCreditNote(
    returnId: string,
    input: CreditNoteInput,
  ): Promise<void> {
    const cleanNumber = input.supplierCreditNoteNumber.trim();

    if (!cleanNumber || cleanNumber.length > 60) {
      throw new Error("Enter a valid supplier credit note number.");
    }

    if (
      !Number.isFinite(input.amount) ||
      input.amount <= 0 ||
      !input.document ||
      input.document.size > MAX_FILE_SIZE
    ) {
      throw new Error("Credit note details or document are invalid.");
    }

    const target = returnRecords.find((item) => item.id === returnId);
    if (!target) {
      throw new Error(
        "This return case could not be found. Refresh and try again.",
      );
    }

    if (target.status !== "awaiting_response") {
      throw new Error("This return case is no longer accepting a credit note.");
    }

    const duplicate = returnRecords.some(
      (item) =>
        item.creditNoteNumber?.toLocaleLowerCase() ===
        cleanNumber.toLocaleLowerCase(),
    );

    if (duplicate) {
      throw new Error("This credit note number has already been submitted.");
    }

    await delay(undefined);

    returnRecords = returnRecords.map((item) =>
      item.id === returnId
        ? {
            ...item,
            creditNoteNumber: cleanNumber,
            status: "under_review" as const,
          }
        : item,
    );
  },
};
