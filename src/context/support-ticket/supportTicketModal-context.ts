import type { SupportTicketModalContextValue } from "@/context/support-ticket/types";
import { createContext } from "react";

export const SupportTicketModalContext =
  createContext<SupportTicketModalContextValue | null>(null);
