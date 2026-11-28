import type { ShipmentModalContextValue } from "@/context/shipment/types";
import { createContext } from "react";

export const ShipmentModalContext =
  createContext<ShipmentModalContextValue | null>(null);
