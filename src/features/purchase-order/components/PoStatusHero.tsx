import DownloadButton from "@/components/common/DownloadButton";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  downloadOrderPack,
  getPoStatusMeta,
} from "@/features/purchase-order/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  getInvoiceCreatePath,
  getPurchaseOrderActionPath,
  getShipmentCreatePath,
} from "@/utils/routes";
import { type FC } from "react";
import Arrow from "@/components/icons/Arrow";

interface PoStatusHeroProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  busy: boolean;
  onWithdrawChange: () => void;
  onSendReminder: () => void;
  onScrollTo: (sectionId: string) => void;
}

const PoStatusHero: FC<PoStatusHeroProps> = ({
  po,
  permissions: p,
  busy,
  onWithdrawChange,
  onSendReminder,
  onScrollTo,
}) => {
  const meta = getPoStatusMeta(p.displayStatus);
  const path = (action: Parameters<typeof getPurchaseOrderActionPath>[1]) =>
    getPurchaseOrderActionPath(po.id, action);

  const headline =
    p.deliveryOverdue && p.canCreateShipment
      ? "Delivery is overdue — ship the rest now"
      : p.deliveryOverdue
        ? "Delivery window closed"
        : p.needsRejectionDecision
          ? "Some goods were rejected — choose how to settle"
          : p.paymentOverdue
            ? "Payment is overdue"
            : meta.headline;

  return (
    <RecordStatusHero
      tone={
        p.deliveryOverdue || p.paymentOverdue || p.needsRejectionDecision
          ? "danger"
          : meta.tone
      }
      headline={headline}
      description={meta.description}
      actions={
        <>
          {p.canAccept && (
            <>
              <ButtonLink
                to={path("decline")}
                variant="secondary"
                viewTransition
              >
                Decline
              </ButtonLink>
              <ButtonLink to={path("accept")} viewTransition className="group">
                Accept order
                <Arrow />
              </ButtonLink>
            </>
          )}

          {p.canWithdrawChange && (
            <Button
              variant="secondary"
              onClick={onWithdrawChange}
              disabled={busy}
            >
              Withdraw request
            </Button>
          )}

          {p.canCreateShipment && (
            <ButtonLink
              to={getShipmentCreatePath(po.id)}
              viewTransition
              className="group"
            >
              Create shipment
              <Arrow />
            </ButtonLink>
          )}

          {!p.canCreateShipment &&
            p.shipWindowClosed &&
            p.canRequestChange &&
            p.changeFields.includes("deliveryDate") && (
              <ButtonLink to={path("change")} viewTransition className="group">
                Request extension
                <Arrow />
              </ButtonLink>
            )}

          {p.needsRejectionDecision && (
            <Button
              className="group"
              onClick={() => onScrollTo("po-settlement")}
            >
              Choose resolution
              <Arrow />
            </Button>
          )}

          {p.canSubmitInvoice && (
            <ButtonLink
              to={getInvoiceCreatePath(po.id)}
              viewTransition
              className="group"
            >
              Submit invoice
              <Arrow />
            </ButtonLink>
          )}

          {p.paymentOverdue && (
            <Button
              onClick={onSendReminder}
              disabled={busy || !p.canSendReminder}
              title={
                p.canSendReminder ? undefined : "Reminder already sent today"
              }
            >
              {p.canSendReminder ? "Send payment reminder" : "Reminder sent"}
            </Button>
          )}

          {po.status === "completed" && (
            <>
              {p.canRate && (
                <Button
                  variant="secondary"
                  onClick={() => onScrollTo("po-feedback")}
                >
                  Rate buyer
                </Button>
              )}
              <DownloadButton
                label="Order pack"
                variant="primary"
                onDownload={() => downloadOrderPack(po)}
              />
            </>
          )}
        </>
      }
    >
      {p.displayStatus === "awaiting_acceptance" && (
        <RecordHeroNote>
          Respond by {formatIstDateTime(p.respondDeadline)}.
        </RecordHeroNote>
      )}
      {po.declineReason && p.displayStatus === "declined" && (
        <RecordHeroNote>Reason: {po.declineReason}</RecordHeroNote>
      )}
      {po.cancelReason && p.displayStatus === "cancelled" && (
        <RecordHeroNote>Buyer note: {po.cancelReason}</RecordHeroNote>
      )}
      {p.deliveryOverdue && p.canCreateShipment && (
        <RecordHeroNote tone="danger">
          {p.quantities.remaining} {po.unit} were due on{" "}
          {formatDate(po.deliveryDate)}. Shipping closes on{" "}
          {formatIstDateTime(p.shipWindowEnd)}.
        </RecordHeroNote>
      )}
      {po.invoice?.status === "rejected" && po.status === "invoice_pending" && (
        <RecordHeroNote tone="danger">
          Invoice {po.invoice.number} was returned: {po.invoice.rejectionReason}
        </RecordHeroNote>
      )}
      {po.invoice?.status === "withdrawn" &&
        po.status === "invoice_pending" && (
          <RecordHeroNote>
            You withdrew invoice {po.invoice.number}. Submit a corrected one.
          </RecordHeroNote>
        )}
      {p.canSubmitInvoice && (
        <RecordHeroNote>
          Invoice up to {formatCurrency(p.billableAmount, po.currency)} by{" "}
          {formatIstDateTime(p.invoiceDeadline)}.
        </RecordHeroNote>
      )}
      {po.payment && po.status === "payment_scheduled" && (
        <RecordHeroNote tone={p.paymentOverdue ? "danger" : "default"}>
          {formatCurrency(po.payment.amount, po.currency)} due on{" "}
          {formatDate(po.payment.dueDate)}.
        </RecordHeroNote>
      )}
      {p.lockedReason && (
        <RecordHeroNote tone="lock">{p.lockedReason}</RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default PoStatusHero;
