import { ArrowRightIcon } from "@/assets/icons/icons";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Skeleton from "@/components/skeleton/Skeleton";
import TextLink from "@/components/ui/TextLink";
import SupportStatusBadge from "@/features/support/components/SupportStatusBadge";
import { SUPPORT_LIST_ERROR } from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type { SupportTicket } from "@/features/support/types";
import { getSupportPermissions } from "@/features/support/utils";
import { APP_ROUTES } from "@/constants/routes";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useNow } from "@/hooks/useNow";
import { getSupportTicketPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { Link } from "react-router-dom";

const MAX_ROWS = 3;

const rank = (ticket: SupportTicket, now: number) => {
  const p = getSupportPermissions(ticket, now);
  if (p.needsAction) return 0;
  if (p.responseOverdue) return 1;
  return 2;
};

const HelpTicketsCard: FC<{ delay?: number }> = ({ delay }) => {
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    SUPPORT_LIST_ERROR,
  );
  const now = useNow(60_000);

  const summary = useMemo(() => {
    if (state.status !== "success") return null;
    const active = state.data.filter((ticket) => ticket.status !== "closed");
    const sorted = [...active].sort(
      (a, b) =>
        rank(a, now) - rank(b, now) ||
        b.lastUpdated.localeCompare(a.lastUpdated),
    );
    return {
      total: active.length,
      needsYou: active.filter((t) => getSupportPermissions(t, now).needsAction)
        .length,
      rows: sorted.slice(0, MAX_ROWS).map((ticket) => ({
        ticket,
        overdue: getSupportPermissions(ticket, now).responseOverdue,
      })),
    };
  }, [state, now]);

  return (
    <RecordSectionCard
      title="Your support tickets"
      description={
        summary
          ? summary.needsYou > 0
            ? `${summary.needsYou} ${summary.needsYou === 1 ? "needs" : "need"} your reply`
            : `${summary.total} active`
          : undefined
      }
      actions={
        <TextLink to={APP_ROUTES.support} className="text-sm">
          View all
        </TextLink>
      }
      delay={delay}
    >
      {state.status === "loading" && (
        <div
          aria-busy="true"
          aria-label="Loading your tickets"
          className="space-y-3"
        >
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <p className="text-sm text-secondary-text">
          We couldn't load your tickets.{" "}
          <button
            type="button"
            onClick={retry}
            className="font-medium text-foreground underline"
          >
            Try again
          </button>
        </p>
      )}

      {summary &&
        (summary.rows.length === 0 ? (
          <p className="text-sm text-secondary-text">
            No open tickets. Raise one from any guide if you get stuck.
          </p>
        ) : (
          <ul className="-my-1 space-y-1">
            {summary.rows.map(({ ticket, overdue }) => (
              <li key={ticket.id}>
                <Link
                  to={getSupportTicketPath(ticket.id)}
                  viewTransition
                  className="group -mx-2 flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-hover"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground group-hover:underline">
                      {ticket.subject}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-secondary-text">
                      {ticket.id}
                      <SupportStatusBadge
                        status={ticket.status}
                        overdue={overdue}
                      />
                    </span>
                  </span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-secondary-text transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </RecordSectionCard>
  );
};

export default HelpTicketsCard;
