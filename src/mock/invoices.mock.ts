import type { InvoiceReturn } from "@/features/invoice/types";

export const INVOICE_RETURNS_MOCK: InvoiceReturn[] = [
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
    raisedDate: "2026-11-12",
  },
  {
    id: "RET-2026-0011",
    itemSummary: "LED work lamps",
    reason: "Short shipment",
    purchaseOrderId: "PO-2026-0838",
    rejectedQuantity: 6,
    unit: "pcs",
    description:
      "Goods receipt recorded six fewer units than the delivery note. A credit note has been submitted for finance review.",
    status: "under_review",
    raisedDate: "2026-11-04",
    creditNoteNumber: "CN/26-27/031",
  },
  {
    id: "RET-2026-0007",
    itemSummary: "Recovery straps",
    reason: "Damaged in transit",
    purchaseOrderId: "PO-2026-0811",
    rejectedQuantity: 4,
    unit: "pcs",
    description:
      "Four straps arrived with torn stitching. The credit adjustment was approved and posted to the account statement.",
    status: "resolved",
    raisedDate: "2026-10-22",
    creditNoteNumber: "CN/26-27/024",
  },
];
