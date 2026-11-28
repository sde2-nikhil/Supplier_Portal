import type { CatalogueModalContextValue } from "@/context/catalogue/types";
import { createContext } from "react";

export const CatalogueModalContext =
  createContext<CatalogueModalContextValue | null>(null);
