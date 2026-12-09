import { ReceiptIcon, ReturnIcon, ShieldIcon } from "@/assets/icons/icons";
import AttachmentList from "@/components/common/AttachmentList";
import DownloadButton from "@/components/common/DownloadButton";
import Arrow from "@/components/icons/Arrow";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import { APP_ROUTES } from "@/constants/routes";
import type { ReturnCase, ReturnPermissions } from "@/features/returns/types";
import {
  downloadReturnDocument,
  downloadReturnSummary,
  outcomeLabel,
} from "@/features/returns/utils";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getReturnActionPath } from "@/utils/routes";
import { type FC } from "react";

interface ReturnClosureCardProps {
  record: ReturnCase;
  permissions: ReturnPermissions;
  delay?: number;
}

const capaBadge = (record: ReturnCase, p: ReturnPermissions) => {
  const capa = record.capa!;
  if (capa.review?.outcome === "accepted")
    return { label: "Accepted", tone: "success" } as const;
  if (capa.review?.outcome === "rework")
    return { label: "Rework requested", tone: "danger" } as const;
  if (capa.submission) return { label: "In review", tone: "info" } as const;
  return p.capaOverdue
    ? ({ label: "Overdue", tone: "danger" } as const)
    : ({ label: `Due ${formatDate(capa.dueDate)}`, tone: "warning" } as const);
};

const ReturnClosureCard: FC<ReturnClosureCardProps> = ({
  record,
  permissions: p,
  delay,
}) => {
  const { settlement, capa, reopen } = record;
  if (!settlement) return null;

  const money =
    settlement.outcome === "credit_posted" ||
    settlement.outcome === "debit_note";
  const debit = settlement.outcome === "debit_note";
  const replaced = settlement.outcome === "replaced";
  const OutcomeIcon = replaced ? ReturnIcon : ReceiptIcon;
  const download = (file: Parameters<typeof downloadReturnDocument>[1]) =>
    downloadReturnDocument(record, file);

  return (
    <RecordSectionCard
      id="return-closure"
      title="Settlement & follow-up"
      description="What was settled, and what's left to close the loop."
      delay={delay}
      actions={
        <DownloadButton
          label="Case statement"
          onDownload={() => downloadReturnSummary(record)}
        />
      }
    >
      <div className="space-y-6">
        <div
          className={cn(
            "animate-fade-up flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between",
            debit
              ? "border-danger-border bg-danger-surface/40"
              : record.status === "withdrawn"
                ? "border-border bg-hover"
                : "border-success-border bg-success-surface/50",
          )}
        >
          <div className="flex min-w-0 gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface shadow-sm">
              <OutcomeIcon
                aria-hidden="true"
                className="size-5 text-foreground"
              />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {outcomeLabel(settlement.outcome)}
              </p>
              <p className="mt-0.5 text-xs text-secondary-text">
                {formatIstDateTime(settlement.at)}
                {settlement.reference && ` · ${settlement.reference}`}
              </p>
              {settlement.note && (
                <p className="mt-1 text-sm text-secondary-text">
                  {settlement.note}
                </p>
              )}
            </div>
          </div>
          {money && settlement.amount !== undefined && (
            <div className="shrink-0 text-left sm:text-right">
              <p className="text-xs text-secondary-text">
                {debit ? "Debited from you" : "Credited to the buyer"}
              </p>
              <p className="text-xl font-semibold tabular-nums text-foreground">
                {formatCurrency(settlement.amount, record.currency)}
              </p>
            </div>
          )}
        </div>

        {money && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
            <p className="min-w-0 text-sm text-secondary-text">
              The adjustment is offset against your open invoices and shows on
              your account statement.
            </p>
            <ButtonLink
              to={APP_ROUTES.accountStatement}
              variant="secondary"
              viewTransition
              className="group"
            >
              Account statement
              <Arrow />
            </ButtonLink>
          </div>
        )}

        {capa && (
          <div className="space-y-3 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                <ShieldIcon aria-hidden="true" className="size-4" />
                Root cause & corrective action
                <Badge tone={capaBadge(record, p).tone} dot>
                  {capaBadge(record, p).label}
                </Badge>
              </h3>
              {p.canSubmitCapa && (
                <ButtonLink
                  to={getReturnActionPath(record.id, "capa")}
                  viewTransition
                  className="group"
                >
                  {capa.submission ? "Rework" : "Send now"}
                  <Arrow />
                </ButtonLink>
              )}
            </div>

            {!capa.submission && (
              <p className="text-sm text-secondary-text">
                ARB quality needs to know why this happened and how you've
                stopped it recurring. Late or missing replies lower your
                supplier quality score.
              </p>
            )}

            {capa.submission && (
              <>
                <RecordFacts
                  items={[
                    {
                      label: "Root cause",
                      value: capa.submission.rootCause,
                      wide: true,
                    },
                    {
                      label: "Corrective action",
                      value: capa.submission.correctiveAction,
                      wide: true,
                    },
                    {
                      label: "Preventive action",
                      value: capa.submission.preventiveAction,
                      wide: true,
                    },
                    {
                      label: "Effective from",
                      value: formatDate(capa.submission.effectiveFrom),
                    },
                    {
                      label: "Sent",
                      value: formatIstDateTime(capa.submission.at),
                    },
                  ]}
                />
                <AttachmentList
                  files={capa.submission.documents}
                  onDownload={download}
                />
              </>
            )}

            {capa.review && (
              <RecordCallout
                tone={capa.review.outcome === "accepted" ? "success" : "danger"}
                title={
                  capa.review.outcome === "accepted"
                    ? "ARB quality accepted your corrective action"
                    : `ARB quality asked for rework — resend by ${formatDate(capa.dueDate)}`
                }
                meta={formatIstDateTime(capa.review.at)}
              >
                {capa.review.note}
              </RecordCallout>
            )}
          </div>
        )}

        {/* Reopen */}
        {reopen ? (
          <div className="space-y-3 border-t border-border pt-5">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
              Reopen request
              <Badge
                tone={
                  reopen.outcome === "accepted"
                    ? "success"
                    : reopen.outcome === "declined"
                      ? "neutral"
                      : "warning"
                }
                dot
              >
                {reopen.outcome === "accepted"
                  ? "Accepted"
                  : reopen.outcome === "declined"
                    ? "Declined"
                    : "Buyer reviewing"}
              </Badge>
            </h3>
            <p className="wrap-break-word text-sm text-foreground">
              {reopen.reason}
            </p>
            <AttachmentList files={reopen.documents} onDownload={download} />
            {reopen.buyerNote && (
              <RecordCallout
                tone={reopen.outcome === "accepted" ? "success" : "neutral"}
                title="Buyer replied"
                meta={reopen.decidedAt && formatIstDateTime(reopen.decidedAt)}
              >
                {reopen.buyerNote}
              </RecordCallout>
            )}
          </div>
        ) : p.reopenUntil && record.status === "resolved" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="min-w-0 text-sm text-secondary-text">
              {p.canReopen
                ? `Settlement looks wrong? You can reopen this case once, until ${formatDate(p.reopenUntil)}.`
                : `The reopen window closed on ${formatDate(p.reopenUntil)}.`}
            </p>
            {p.canReopen && (
              <ButtonLink
                to={getReturnActionPath(record.id, "reopen")}
                variant="secondary"
                viewTransition
              >
                Reopen case
              </ButtonLink>
            )}
          </div>
        ) : null}
      </div>
    </RecordSectionCard>
  );
};

export default ReturnClosureCard;
