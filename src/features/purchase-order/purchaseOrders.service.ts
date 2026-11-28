import type { PurchaseOrderRow } from "@/features/dashboard/types";
import { PURCHASE_ORDERS_MOCK } from "@/mock/purchase-orders.mock";

function mockResolve(signal?: AbortSignal): Promise<PurchaseOrderRow[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(PURCHASE_ORDERS_MOCK);
    }, 700);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export const purchaseOrdersService = {
  /** Replace the mock with the purchase-orders API request when available. */
  getPurchaseOrders(signal?: AbortSignal): Promise<PurchaseOrderRow[]> {
    return mockResolve(signal);
  },
};
