import type { PurchaseOrderModalContextValue } from "@/context/purchase-order/types";
import { createContext } from "react";

export const PurchaseOrderModalContext =
  createContext<PurchaseOrderModalContextValue | null>(null);
