import type { ServiceMilestone } from "@/features/service-milestone/types";

export const SERVICE_MILESTONES_MOCK: ServiceMilestone[] = [
  {
    id: "MS-2026-031",
    title: "Battery testing report",
    purchaseOrderId: "PO-2026-0842",
    dueDate: "2026-12-13",
    value: 540,
    currency: "USD",
    status: "ready_to_submit",
  },
  {
    id: "MS-2026-028",
    title: "On-site inspection",
    purchaseOrderId: "PO-2026-0838",
    dueDate: "2026-12-10",
    value: 300,
    currency: "USD",
    status: "under_review",
  },
  {
    id: "MS-2026-024",
    title: "Maintenance completion",
    purchaseOrderId: "PO-2026-0826",
    dueDate: "2026-12-04",
    value: 216,
    currency: "USD",
    status: "accepted",
  },
];
