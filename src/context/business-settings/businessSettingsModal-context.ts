import type { BusinessSettingsModalContextValue } from "@/context/business-settings/types";
import { createContext } from "react";

export const BusinessSettingsModalContext =
  createContext<BusinessSettingsModalContextValue | null>(null);
