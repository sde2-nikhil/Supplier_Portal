import type { InvoicePageData } from "@/features/invoice/types";

export const INVOICE_PAGE_MOCK: InvoicePageData = {
  invoices: [
    {
      id: "INV-2026-0118",
      supplierInvoiceNumber: "VE/26-27/118",
      purchaseOrderId: "PO-2026-0826",
      invoiceDate: "2026-11-08",
      amount: 2220,
      currency: "USD",
      status: "correction_required",
    },
    {
      id: "INV-2026-0115",
      supplierInvoiceNumber: "VE/26-27/115",
      purchaseOrderId: "PO-2026-0838",
      invoiceDate: "2026-11-06",
      amount: 1920,
      currency: "USD",
      status: "under_review",
    },
    {
      id: "INV-2026-0102",
      supplierInvoiceNumber: "VE/26-27/102",
      purchaseOrderId: "PO-2026-0838",
      invoiceDate: "2026-11-03",
      amount: 3840,
      currency: "USD",
      status: "partially_paid",
    },
    {
      id: "INV-2026-0096",
      supplierInvoiceNumber: "VE/26-27/096",
      purchaseOrderId: "PO-2026-0811",
      invoiceDate: "2026-10-30",
      amount: 780,
      currency: "USD",
      status: "paid",
    },
  ],
  returns: [
    {
      id: "RET-2026-0014",
      itemSummary: "Battery chargers",
      reason: "Quality rejection",
      purchaseOrderId: "PO-2026-0826",
      rejectedQuantity: 2,
      unit: "pcs",
      description:
        "ARB reported inconsistent output in two units. Review the discrepancy and propose a credit adjustment or replacement.",
      status: "awaiting_response",
    },
  ],
};
