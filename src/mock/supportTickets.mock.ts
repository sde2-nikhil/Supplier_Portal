import type { SupportTicket } from "@/features/support/types";

export const SUPPORT_TICKETS_MOCK: SupportTicket[] = [
  {
    id: "TKT-0042",
    subject: "Invoice document clarification",
    category: "invoice",
    relatedDocument: "INV-2026-0118",
    lastUpdated: "2026-11-08",
    status: "awaiting_reply",
  },
  {
    id: "TKT-0038",
    subject: "Delivery slot for next consignment",
    category: "shipment",
    relatedDocument: "SHP-2026-0128",
    lastUpdated: "2026-11-07",
    status: "open",
  },
  {
    id: "TKT-0031",
    subject: "Supplier SKU mapping completed",
    category: "catalogue",
    relatedDocument: "LST-1042",
    lastUpdated: "2026-11-03",
    status: "resolved",
  },
];
