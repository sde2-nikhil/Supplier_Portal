import type { RfqModalContextValue } from "@/context/rfq/types";
import { createContext } from "react";

export const RfqModalContext = createContext<RfqModalContextValue | null>(null);
