import type { PurchaseOrderRow } from "@/features/dashboard/types";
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

  const url = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  const fileName = order.id.replace(/[^\w.-]/g, "_");

  link.href = url;
  link.download = `${fileName}-sample.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
