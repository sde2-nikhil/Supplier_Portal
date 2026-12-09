import { ArrowRightIcon, ChevronRightIcon } from "@/assets/icons/icons";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import ReconStatusBadge from "@/features/account-statement/components/ReconStatusBadge";
import type { Reconciliation } from "@/features/account-statement/types";
import {
  formatPeriod,
  formatSigned,
  getReconPermissions,
  reconTitle,
} from "@/features/account-statement/utils";
import { getReconciliationDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface ReconciliationsPanelProps {
  records: readonly Reconciliation[];
  createPath: string;
  limit?: number;
}

const ReconciliationsPanel: FC<ReconciliationsPanelProps> = ({
  records,
  createPath,
  limit = 3,
}) => {
  const shown = records.slice(0, limit);

  return (
    <Panel>
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">
            Balance reconciliations
          </h2>
          <p className="mt-0.5 text-xs text-secondary-text">
            Confirm the balance with ARB, or report a difference and track it to
            an agreed adjustment.
          </p>
        </div>
        {records.length > 0 && (
          <ButtonLink
            to={APP_ROUTES.reconciliations}
            variant="secondary"
            viewTransition
            className="shrink-0"
          >
            View all ({records.length})
            <ArrowRightIcon className="size-4" />
          </ButtonLink>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-secondary-text">
            No reconciliations for this account yet. Confirming your balance
            each month keeps audits simple.
          </p>
          <ButtonLink to={createPath} viewTransition className="shrink-0">
            Reconcile balance
          </ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {shown.map((record, index) => {
            const p = getReconPermissions(record);
            return (
              <li
                key={record.id}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Link
                  to={getReconciliationDetailsPath(record.id)}
                  viewTransition
                  className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {reconTitle(record)}{" "}
                      <span className="text-secondary-text">· {record.id}</span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-secondary-text">
                      {formatPeriod(record.periodFrom, record.periodTo)}
                      {record.kind === "difference" &&
                        ` · ${formatSigned(p.difference, record.currency)}`}
                    </p>
                  </div>
                  <ReconStatusBadge
                    status={record.status}
                    overdue={p.deadlinePassed}
                    className="hidden sm:inline-flex"
                  />
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="size-5 shrink-0 text-secondary-text transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
};

export default ReconciliationsPanel;
