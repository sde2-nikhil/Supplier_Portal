import type {
  CreateInvoiceValues,
  InvoiceDemoAction,
  InvoiceFormValues,
  InvoiceOrderOption,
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
};
