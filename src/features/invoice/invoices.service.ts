import { MAX_FILE_SIZE } from "@/constants/file";
import type {
  CreateInvoiceValues,
  CreditNoteInput,
  InvoiceDemoAction,
  InvoiceFormValues,
  InvoiceOrderOption,
  InvoiceReturn,
  InvoiceView,
} from "@/features/invoice/types";
import {
  getUsedInvoiceNumbers,
  sortInvoices,
  toInvoiceView,
  toPurchaseOrderId,
  validateInvoiceForm,
} from "@/features/invoice/utils";
import {
  poStore,
  purchaseOrdersService,
} from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoStatus,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { getPoPermissions } from "@/features/purchase-order/utils";
import { INVOICE_RETURNS_MOCK } from "@/mock/invoices.mock";

const { fail } = poStore;

const firstError = (errors: object) => {
  const message = Object.values(errors).find(Boolean);
  if (message) fail("validation", String(message));
};

const toView = (po: PurchaseOrderItem): InvoiceView =>
  toInvoiceView(po) ?? fail("not_found", `No invoice on ${po.id}.`);

const submit = async (
  poId: string,
  values: InvoiceFormValues,
  expected: PoStatus,
): Promise<InvoiceView> => {
  const orders = poStore.all();
  const po =
    orders.find((order) => order.id === poId) ??
    fail("not_found", `Purchase order ${poId} could not be found.`);
  firstError(
    validateInvoiceForm(
      values,
      po,
      getPoPermissions(po),
      getUsedInvoiceNumbers(orders),
    ),
  );
  return toView(
    await purchaseOrdersService.submitInvoice(poId, values, expected),
  );
};

let returnRecords = INVOICE_RETURNS_MOCK.map((item) => ({ ...item }));

function delay<T>(value: T, delayMs = 300): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), delayMs);
  });
}

export const invoicesService = {
  uploadDocument: purchaseOrdersService.uploadDocument,

  async getInvoices(signal?: AbortSignal): Promise<InvoiceView[]> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return orders
      .map(toInvoiceView)
      .filter((view): view is InvoiceView => view !== null)
      .sort(sortInvoices);
  },

  /** Invoices plus orders that are ready for their first invoice. */
  async getInvoicesPage(signal?: AbortSignal): Promise<{
    invoices: InvoiceView[];
    readyToInvoice: InvoiceOrderOption[];
  }> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return {
      invoices: orders
        .map(toInvoiceView)
        .filter((view): view is InvoiceView => view !== null)
        .sort(sortInvoices),
      readyToInvoice: orders
        .filter((po) => po.status === "invoice_pending" && !po.invoice)
        .map((po) => ({ po, permissions: getPoPermissions(po) })),
    };
  },

  async getInvoice(id: string, signal?: AbortSignal): Promise<InvoiceView> {
    await poStore.wait(undefined, 450, signal);
    const poId = toPurchaseOrderId(id);
    const po = poStore
      .all()
      .find((order) => order.id === poId && order.invoice);
    return po
      ? toView(po)
      : fail("not_found", `Invoice ${id} could not be found.`);
  },

  /** Orders waiting for an invoice, plus every number already used. */
  async getCreateContext(signal?: AbortSignal): Promise<{
    options: InvoiceOrderOption[];
    usedNumbers: Map<string, string>;
  }> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return {
      options: orders
        .filter((po) => po.status === "invoice_pending")
        .map((po) => ({ po, permissions: getPoPermissions(po) })),
      usedNumbers: getUsedInvoiceNumbers(orders),
    };
  },

  async getUsedNumbers(signal?: AbortSignal): Promise<Map<string, string>> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return getUsedInvoiceNumbers(orders);
  },

  createInvoice(
    values: CreateInvoiceValues,
    expected: PoStatus,
  ): Promise<InvoiceView> {
    return submit(values.purchaseOrderId, values, expected);
  },

  resubmitInvoice(
    view: InvoiceView,
    values: InvoiceFormValues,
  ): Promise<InvoiceView> {
    if (view.status !== "correction_required" && view.status !== "withdrawn")
      fail("invalid_state", "This invoice doesn't need to be re-issued.");
    return submit(view.po.id, values, view.po.status);
  },

  async withdrawInvoice(view: InvoiceView): Promise<InvoiceView> {
    return toView(
      await purchaseOrdersService.withdrawInvoice(view.po.id, view.po.status),
    );
  },

  async sendPaymentReminder(view: InvoiceView): Promise<InvoiceView> {
    return toView(
      await purchaseOrdersService.sendPaymentReminder(
        view.po.id,
        view.po.status,
      ),
    );
  },

  /** DEMO: what the buyer's finance team does. */
  async demoAction(
    view: InvoiceView,
    action: InvoiceDemoAction,
  ): Promise<InvoiceView> {
    return toView(
      await purchaseOrdersService.demoBuyerAction(view.po.id, action),
    );
  },

  /* ---------------------------------------------------------------- */
  /* Returns & credit notes                                            */
  /* ---------------------------------------------------------------- */

  getReturns(signal?: AbortSignal): Promise<InvoiceReturn[]> {
    return poStore.wait(
      returnRecords.map((item) => ({ ...item })),
      700,
      signal,
    );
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
