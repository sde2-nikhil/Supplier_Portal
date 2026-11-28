import type { ReturnCaseModalContextValue } from "@/context/return-case/types";
import { createContext } from "react";

export const ReturnCaseModalContext =
  createContext<ReturnCaseModalContextValue | null>(null);
