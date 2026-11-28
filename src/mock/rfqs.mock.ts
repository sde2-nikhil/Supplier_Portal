import type { RfqItem } from "@/features/rfq/types";

export const RFQS_MOCK: RfqItem[] = [
  {
    id: "RFQ-2026-0184",
    requirement: "Smart BMS for 48V battery packs",
    quantity: 200,
    unit: "pcs",
    quoteBy: "2026-11-12",
    buyer: "Priya Sharma",
    status: "awaiting_quote",
  },
  {
    id: "RFQ-2026-0179",
    requirement: "LiFePO4 cells — replenishment",
    quantity: 500,
    unit: "pcs",
    quoteBy: "2026-11-14",
    buyer: "Rahul Mehta",
    status: "draft",
  },
  {
    id: "RFQ-2026-0172",
    requirement: "Battery charger price confirmation",
    quantity: 100,
    unit: "pcs",
    quoteBy: "2026-11-07",
    buyer: "Priya Sharma",
    status: "submitted",
  },
];
