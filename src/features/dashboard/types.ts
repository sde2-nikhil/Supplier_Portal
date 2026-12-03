export interface DashboardStats {
  openRfqs: number;
  poPending: number;
  activeOrders: number;
  inTransit: number;
  invoiceBalance: number;
  currency: string;
}

export type AttentionKind = "order" | "quote" | "invoice";

export type ActivityType =
  "purchase_order" | "invoice" | "shipment" | "listing";

export interface AttentionItem {
  id: string;
  kind: AttentionKind;
  title: string;
  subtitle: string;
  actionLabel: string;
  to: string;
  referenceId?: string;
}

export interface ActivityItem {
  id: string;
  type?: ActivityType;
  title: string;
  description: string;
  when: string;
  unread: boolean;
  referenceId?: string;
}

export interface PurchaseOrderRow {
  id: string;
  product: string;
  quantity: number;
  unit: string;
  value: number;
  currency: string;
  deliveryDate: string;
  status: string;
  buyer?: string;
  deliveryDestination?: string;
  paymentTerms?: string;
  dispatchAllocated?: number;
  received?: number;
  revision?: number;
}

export interface DashboardData {
  stats: DashboardStats;
  attention: AttentionItem[];
  activity: ActivityItem[];
  orders: PurchaseOrderRow[];
}
