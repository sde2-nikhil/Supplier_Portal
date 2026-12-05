import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  LockIcon,
  SendIcon,
} from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import type {
  RfqBadgeTone,
  RfqItem,
  RfqPermissions,
} from "@/features/rfq/types";
import { getLatestRevision, getStatusMeta } from "@/features/rfq/utils";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import { getRfqQuotePath } from "@/utils/routes";
import { type ComponentType, type FC, type SVGProps } from "react";

const SURFACES: Record<RfqBadgeTone, string> = {
  danger: "border-danger-border bg-danger-surface/60",
  amber: "border-warning-border bg-warning-surface/60",
  warning: "border-caution-border bg-caution-surface/60",
  info: "border-info-border bg-info-surface/60",
  attention: "border-primary bg-hover",
  success: "border-success-border bg-success-surface/70",
  neutral: "border-border bg-hover",
};

const ICONS: Record<RfqBadgeTone, ComponentType<SVGProps<SVGSVGElement>>> = {
  danger: AlertIcon,
  amber: DocumentIcon,
  warning: ClockIcon,
  info: SendIcon,
  attention: AlertIcon,
  success: CheckCircleIcon,
  neutral: LockIcon,
};

interface RfqStatusHeroProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  busy: boolean;
  onWithdraw: () => void;
  onDiscardDraft: () => void;
}

const RfqStatusHero: FC<RfqStatusHeroProps> = ({
  rfq,
  permissions,
  busy,
  onWithdraw,
  onDiscardDraft,
}) => {
  const meta = getStatusMeta(permissions.displayStatus);
  const Icon = ICONS[meta.tone];
  const latest = getLatestRevision(rfq);
  const quotePath = getRfqQuotePath(rfq.id);

  return (
    <section
      aria-labelledby="rfq-status-headline"
      className={cn(
        "animate-fade-up rounded-2xl border p-5 transition-colors duration-500 sm:p-6",
        SURFACES[meta.tone],
      )}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-current/10 bg-surface shadow-sm">
            <Icon aria-hidden="true" className="size-5 text-foreground" />
          </span>
          <div className="min-w-0">
            <h2
              id="rfq-status-headline"
              className="text-lg font-semibold text-foreground"
            >
              {meta.headline}
            </h2>
            <p className="mt-1 text-sm text-secondary-text">
              {meta.description}
            </p>

            {permissions.displayStatus === "withdrawn" &&
              rfq.withdrawnReason && (
                <p className="mt-2 text-sm text-foreground">
                  Reason: {rfq.withdrawnReason}
                </p>
              )}
            {rfq.decision?.note &&
              (permissions.displayStatus === "awarded" ||
                permissions.displayStatus === "not_awarded") && (
                <p className="mt-2 text-sm text-foreground">
                  Buyer note: {rfq.decision.note}
                </p>
              )}
            {permissions.lockedReason && (
              <p className="mt-2 flex items-start gap-1.5 text-sm text-foreground">
                <LockIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {permissions.lockedReason}
              </p>
            )}
            {permissions.quoteValidityLapsed && latest && (
              <p
                role="alert"
                className="mt-2 flex items-start gap-1.5 text-sm text-danger"
              >
                <AlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                Your quotation validity ended on{" "}
                {formatDate(latest.quote.validUntil)}.
                {permissions.canRevise
                  ? " Revise it to extend validity."
                  : " Contact the buyer to extend it."}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
          {permissions.canQuote && (
            <>
              {permissions.canDiscardDraft && (
                <Button
                  variant="secondary"
                  onClick={onDiscardDraft}
                  disabled={busy}
                >
                  Discard draft
                </Button>
              )}
              <ButtonLink to={quotePath} viewTransition className="group">
                {rfq.status === "draft"
                  ? "Continue draft"
                  : "Prepare quotation"}
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
            </>
          )}

          {permissions.canRevise && rfq.status !== "negotiation" && (
            <>
              {permissions.canWithdraw && (
                <Button
                  variant="secondary"
                  onClick={onWithdraw}
                  disabled={busy}
                >
                  Withdraw
                </Button>
              )}
              <ButtonLink to={quotePath} viewTransition className="group">
                Revise quotation
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
            </>
          )}

          {permissions.canRespondToCounter && (
            <Button
              className="group"
              onClick={() => {
                const target = document.getElementById("counter-offer");
                target?.scrollIntoView({ behavior: "smooth", block: "start" });
                target?.focus({ preventScroll: true });
              }}
            >
              Respond to counter-offer
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          )}

          {permissions.displayStatus === "awarded" && (
            <ButtonLink to={APP_ROUTES.purchaseOrders} viewTransition>
              {rfq.decision?.purchaseOrderId
                ? `Open ${rfq.decision.purchaseOrderId}`
                : "View purchase orders"}
              <ArrowRightIcon className="size-4" />
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
};

export default RfqStatusHero;
