import { APP_ROUTES } from "@/constants/routes";
import type { TaskItem } from "@/features/task/types";
import { formatCurrency } from "@/utils/format.utils";

export const TASKS_MOCK: TaskItem[] = [
  {
    id: "t1",
    kind: "order",
    title: "Confirm purchase order",
    subtitle: `PO-2026-0842 · ${formatCurrency(5880)}`,
    actionLabel: "Review order",
    to: APP_ROUTES.purchaseOrders,
    referenceId: "PO-2026-0842",
  },
  {
    id: "t2",
    kind: "quote",
    title: "Submit your quotation",
    subtitle: "Smart BMS for 48V battery packs · Due 12 Nov 2026",
    actionLabel: "Prepare quote",
    to: APP_ROUTES.rfqs,
    referenceId: "RFQ-2026-0184",
  },
  {
    id: "t3",
    kind: "quote",
    title: "Submit your quotation",
    subtitle: "LiFePO4 cells — replenishment · Due 14 Nov 2026",
    actionLabel: "Prepare quote",
    to: APP_ROUTES.rfqs,
    referenceId: "RFQ-2026-0179",
  },
  {
    id: "t4",
    kind: "invoice",
    title: "Update invoice document",
    subtitle: "VE/26-27/118 · Final invoice required",
    actionLabel: "Review invoice",
    to: APP_ROUTES.invoices,
    urgent: true,
    referenceId: "INV-2026-0118",
  },
];
