import DeadlineChip from "@/components/common/DeadlineChip";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { ChatIcon } from "@/components/ui/icons";
import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type { RfqItem, RfqPermissions } from "@/features/rfq/types";
import { calculateQuoteTotals, getLatestRevision } from "@/features/rfq/utils";
import { endOfIstDay, formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency } from "@/utils/format.utils";
import { getRfqQuotePath } from "@/utils/routes";
import { type FC } from "react";

interface RfqCounterOfferCardProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  now: number;
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
  delay?: number;
}

const RfqCounterOfferCard: FC<RfqCounterOfferCardProps> = ({
  rfq,
  permissions,
  now,
  busy,
  onAccept,
  onDecline,
  delay,
}) => {
  const counter = rfq.counterOffer;
  const latest = getLatestRevision(rfq);
  if (!counter || !latest) return null;

  const currentRate = Number(latest.quote.unitRate);
  const newTotals = calculateQuoteTotals(
    { ...latest.quote, unitRate: String(counter.targetUnitRate) },
    rfq.quantity,
  );
  const dropPercent =
    currentRate > 0
      ? ((currentRate - counter.targetUnitRate) / currentRate) * 100
      : 0;
  const money = (value: number | undefined) =>
    formatCurrency(value ?? Number.NaN, rfq.currency);
  const respondBy = endOfIstDay(counter.respondBy);

  return (
    <RfqSectionCard
      id="counter-offer"
      title="Buyer counter-offer"
      description={`Sent ${formatIstDateTime(counter.sentAt)}`}
      delay={delay}
      className={
        permissions.canRespondToCounter ? "ring-2 ring-primary/20" : undefined
      }
      actions={
        !counter.response && <DeadlineChip deadline={respondBy} now={now} />
      }
    >
      <div className="flex gap-3 rounded-xl bg-hover p-4">
        <ChatIcon
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-secondary-text"
        />
        <p className="text-sm text-foreground">“{counter.message}”</p>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border p-4">
          <dt className="text-xs text-secondary-text">Your unit rate</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">
            {money(currentRate)}
          </dd>
        </div>
        <div className="rounded-xl border border-primary p-4">
          <dt className="text-xs text-secondary-text">Buyer target</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">
            {money(counter.targetUnitRate)}
            {dropPercent > 0 && (
              <span className="ml-2 text-xs font-medium text-danger">
                −{dropPercent.toFixed(1)}%
              </span>
            )}
          </dd>
        </div>
        <div className="rounded-xl border border-border p-4">
          <dt className="text-xs text-secondary-text">New total if accepted</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">
            {money(newTotals?.total)}
          </dd>
        </div>
      </dl>

      {counter.response ? (
        <p className="mt-5 text-sm text-secondary-text">
          You {counter.response} this counter-offer
          {counter.respondedAt
            ? ` on ${formatIstDateTime(counter.respondedAt)}`
            : ""}
          .
        </p>
      ) : permissions.canRespondToCounter ? (
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onDecline} disabled={busy}>
            Keep my price
          </Button>
          <ButtonLink
            to={getRfqQuotePath(rfq.id)}
            variant="secondary"
            viewTransition
          >
            Send revised offer
          </ButtonLink>
          <Button onClick={onAccept} disabled={busy || !newTotals}>
            Accept {money(counter.targetUnitRate)}
          </Button>
        </div>
      ) : (
        <p className="mt-5 text-sm text-secondary-text">
          {permissions.lockedReason ??
            "This counter-offer can no longer be answered."}
        </p>
      )}
    </RfqSectionCard>
  );
};

export default RfqCounterOfferCard;
