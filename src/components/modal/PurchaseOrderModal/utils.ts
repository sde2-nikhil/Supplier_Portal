import type { PurchaseOrderRow } from "@/features/dashboard/types";
import { downloadTextFile } from "@/utils/download.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";

export const downloadSampleCopy = (order: PurchaseOrderRow) => {
  const content = [
    `Purchase order: ${order.id}`,
    `Product: ${order.product || "Not provided"}`,
    `Quantity: ${formatQuantity(order.quantity, order.unit)}`,
    `Order value: ${formatCurrency(order.value, order.currency)}`,
    `Delivery date: ${order.deliveryDate ? formatDate(order.deliveryDate) : "Not provided"}`,
    `Status: ${order.status.replace(/_/g, " ") || "Unknown"}`,
    `Buyer: ${order.buyer || "Not provided"}`,
    `Delivery destination: ${order.deliveryDestination || "Not provided"}`,
    `Payment terms: ${order.paymentTerms || "Not provided"}`,
  ].join("\r\n");

  return downloadTextFile(content, `${order.id}-sample.txt`);
};
