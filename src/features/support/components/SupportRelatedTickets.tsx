import { PlusIcon } from "@/assets/icons/icons";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Skeleton from "@/components/skeleton/Skeleton";
import ButtonLink from "@/components/ui/ButtonLink";
import SupportStatusBadge from "@/features/support/components/SupportStatusBadge";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type { SupportTicketCategory } from "@/features/support/types";
import { getSupportPermissions } from "@/features/support/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatDate } from "@/utils/format.utils";
import { getSupportCreatePath, getSupportTicketPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { Link, useLocation } from "react-router-dom";

interface SupportRelatedTicketsProps {
  reference: string;
  category: SupportTicketCategory;
  subject?: string;
  noun?: string;
  delay?: number;
}

const SupportRelatedTickets: FC<SupportRelatedTicketsProps> = ({
  reference,
  category,
  subject,
  noun = "document",
  delay,
}) => {
  const location = useLocation();
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    "We couldn't load related tickets.",
  );

  const related = useMemo(() => {
    if (state.status !== "success") return [];
    const ref = reference.trim().toLocaleLowerCase();
    return state.data.filter(
      (ticket) => ticket.relatedDocument?.trim().toLocaleLowerCase() === ref,
    );
  }, [state, reference]);

  const raiseTo = getSupportCreatePath({
    category,
    ref: reference,
    subject: subject ?? `Query about ${reference}`,
    from: `${location.pathname}${location.search}`,
  });

  return (
    <RecordSectionCard
      title="Support tickets"
      description={`Questions raised on this ${noun}.`}
      delay={delay}
      actions={
        <ButtonLink
          to={raiseTo}
          variant="secondary"
          viewTransition
          className="h-9 px-3 text-xs"
        >
          <PlusIcon className="size-3.5" />
          New
        </ButtonLink>
      }
    >
      {state.status === "loading" && (
        <div className="space-y-2" aria-busy="true">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      )}

      {state.status === "error" && (
        <p className="text-sm text-secondary-text">
          {state.message}{" "}
          <button
            type="button"
            onClick={retry}
            className="font-medium text-foreground underline"
          >
            Try again
          </button>
        </p>
      )}

      {state.status === "success" && related.length === 0 && (
        <p className="text-sm text-secondary-text">
          No questions raised on this {noun} yet.
        </p>
      )}

      {related.length > 0 && (
        <ul className="space-y-2">
          {related.map((ticket) => (
            <li key={ticket.id}>
              <Link
                to={getSupportTicketPath(ticket.id)}
                viewTransition
                className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {ticket.subject}
                  </span>
                  <span className="block text-xs text-secondary-text">
                    {ticket.id} · {formatDate(ticket.lastUpdated)}
                  </span>
                </span>
                <SupportStatusBadge
                  status={ticket.status}
                  overdue={getSupportPermissions(ticket).responseOverdue}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </RecordSectionCard>
  );
};

export default SupportRelatedTickets;
