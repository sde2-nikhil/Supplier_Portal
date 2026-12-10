import type { SupportTicketPreset } from "@/types/routes.utils.types";
import { getSupportCreatePath, getSupportTicketPath } from "@/utils/routes";
import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const useSupportNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;

  const raiseTicket = useCallback(
    (preset: Omit<SupportTicketPreset, "from"> = {}) =>
      navigate(getSupportCreatePath({ ...preset, from }), {
        viewTransition: true,
      }),
    [navigate, from],
  );

  const openTicket = useCallback(
    (ticketId: string) =>
      navigate(getSupportTicketPath(ticketId), { viewTransition: true }),
    [navigate],
  );

  return { raiseTicket, openTicket };
};
