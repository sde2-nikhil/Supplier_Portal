import { SupportTicketModalContext } from "@/context/support-ticket/supportTicketModal-context";
import { useContext } from "react";

export const useSupportTicketModal = () => {
  const context = useContext(SupportTicketModalContext);

  if (!context) {
    throw new Error(
      "useSupportTicketModal must be used inside SupportTicketModalProvider.",
    );
  }

  return context;
};
