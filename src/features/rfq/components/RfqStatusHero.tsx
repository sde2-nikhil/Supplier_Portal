import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowRightIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import type { RfqItem, RfqPermissions } from "@/features/rfq/types";
import { getLatestRevision, getStatusMeta } from "@/features/rfq/utils";
import { formatDate } from "@/utils/format.utils";
import { getPurchaseOrderDetailsPath, getRfqQuotePath } from "@/utils/routes";
import { type FC } from "react";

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
  const latest = getLatestRevision(rfq);
  const quotePath = getRfqQuotePath(rfq.id);
  const poId = rfq.decision?.purchaseOrderId;
  const decided =
    permissions.displayStatus === "awarded" ||
    permissions.displayStatus === "not_awarded";

  const arrow = (
    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
  );

  return (
    <RecordStatusHero
      tone={meta.tone}
      headline={meta.headline}
      description={meta.description}
      actions={
        <>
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
                {arrow}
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
                {arrow}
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
              {arrow}
            </Button>
          )}

          {permissions.displayStatus === "awarded" && (
            <ButtonLink
              to={
                poId
                  ? getPurchaseOrderDetailsPath(poId)
                  : APP_ROUTES.purchaseOrders
              }
              viewTransition
              className="group"
            >
              {poId ? `Open ${poId}` : "View purchase orders"}
              {arrow}
            </ButtonLink>
          )}
        </>
      }
    >
      {permissions.displayStatus === "withdrawn" && rfq.withdrawnReason && (
        <RecordHeroNote>Reason: {rfq.withdrawnReason}</RecordHeroNote>
      )}
      {decided && rfq.decision?.note && (
        <RecordHeroNote>Buyer note: {rfq.decision.note}</RecordHeroNote>
      )}
      {permissions.lockedReason && (
        <RecordHeroNote tone="lock">{permissions.lockedReason}</RecordHeroNote>
      )}
      {permissions.quoteValidityLapsed && latest && (
        <RecordHeroNote tone="danger">
          Your quotation validity ended on {formatDate(latest.quote.validUntil)}
          .
          {permissions.canRevise
            ? " Revise it to extend validity."
            : " Contact the buyer to extend it."}
        </RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default RfqStatusHero;
