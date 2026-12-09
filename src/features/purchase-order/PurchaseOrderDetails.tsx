import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import { BagIcon } from "@/assets/icons/icons";
import { APP_ROUTES } from "@/constants/routes";
import PoChangeRequestsCard from "@/features/purchase-order/components/PoChangeRequestsCard";
import PoDemoControls from "@/features/purchase-order/components/PoDemoControls";
import PoFeedbackCard from "@/features/purchase-order/components/PoFeedbackCard";
import PoOrderSummaryCard from "@/features/purchase-order/components/PoOrderSummaryCard";
import PoPageHeader from "@/features/purchase-order/components/PoPageHeader";
import PoProgress from "@/features/purchase-order/components/PoProgress";
import PoQuantityTracker from "@/features/purchase-order/components/PoQuantityTracker";
import PoSettlementCard from "@/features/purchase-order/components/PoSettlementCard";
import PoStatusHero from "@/features/purchase-order/components/PoStatusHero";
import {
  PO_ACTOR_LABELS,
  SHOW_PO_DEMO_CONTROLS,
} from "@/features/purchase-order/constants";
import {
  purchaseOrdersService,
  toPoError,
} from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoBusyKey,
  PoDemoAction,
  PoDialog,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  getNextPoDeadline,
  getPoNextSteps,
  getPoPermissions,
} from "@/features/purchase-order/utils";
import { useNow } from "@/hooks/useNow";
import { formatQuantity } from "@/utils/format.utils";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { usePurchaseOrderDetails } from "@/hooks/usePurchaseOrderDetails";
import PoShipmentsCard from "@/features/purchase-order/components/PoShipmentsCard";
import PoReturnsCard from "@/features/purchase-order/components/PoReturnsCard";

const DIALOG_ACTIONS = [
  "withdraw_change",
  "replacement",
  "credit_note",
  "reminder",
];

const PurchaseOrderDetails: FC = () => {
  const { poId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, refresh, retry, apply } = usePurchaseOrderDetails(poId);

  const po = state.status === "success" ? state.record : null;
  const now = useNow(30_000, po ? getNextPoDeadline(po) : null);

  const [dialog, setDialog] = useState<PoDialog>(null);
  const [busy, setBusy] = useState<PoBusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );

  // Show a notice handed over by an action page once, then drop it.
  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Purchase order"
        id={poId}
        icon={BagIcon}
        backTo={APP_ROUTES.purchaseOrders}
        backLabel="Back to purchase orders"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getPoPermissions(record, now);

  const run = async (
    key: Exclude<PoBusyKey, null>,
    action: () => Promise<PurchaseOrderItem>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) refresh();
    } finally {
      setBusy(null);
      setDialog(null);
    }
  };

  const scrollTo = (id: string) => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    target?.focus({ preventScroll: true });
  };

  const rejected = record.inspection?.rejectedQuantity ?? 0;

  return (
    <RecordPage>
      <title>{`${record.id} · Purchase orders · Supplier Portal`}</title>

      <PoPageHeader
        po={record}
        permissions={permissions}
        now={now}
        eyebrow="Purchase order"
        backTo={APP_ROUTES.purchaseOrders}
        backLabel="Back to purchase orders"
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <PoStatusHero
        po={record}
        permissions={permissions}
        busy={busy !== null}
        onWithdrawChange={() => setDialog("withdraw_change")}
        onSendReminder={() => setDialog("reminder")}
        onScrollTo={scrollTo}
      />

      <PoProgress po={record} status={permissions.displayStatus} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <PoChangeRequestsCard
            po={record}
            permissions={permissions}
            busy={busy !== null}
            onWithdraw={() => setDialog("withdraw_change")}
            delay={1}
          />
          <PoSettlementCard
            po={record}
            permissions={permissions}
            busy={busy !== null}
            onChooseReplacement={() => setDialog("replacement")}
            onChooseCreditNote={() => setDialog("credit_note")}
            delay={1}
          />
          <PoReturnsCard po={record} delay={2} />
          <PoFeedbackCard
            po={record}
            permissions={permissions}
            busy={busy === "rate"}
            onSubmit={(values) =>
              run(
                "rate",
                () =>
                  purchaseOrdersService.rateBuyer(
                    record.id,
                    values,
                    record.status,
                  ),
                "Thanks — your feedback was sent.",
              )
            }
            delay={2}
          />
          {(record.acceptance || record.shipments.length > 0) && (
            <PoShipmentsCard po={record} permissions={permissions} delay={2} />
          )}
          <PoOrderSummaryCard po={record} delay={3} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <PoDemoControls
              po={record}
              permissions={permissions}
              busyAction={
                busy && !DIALOG_ACTIONS.includes(busy) && busy !== "rate"
                  ? (busy as PoDemoAction)
                  : null
              }
              onAction={(action) =>
                run(
                  action,
                  () =>
                    purchaseOrdersService.demoBuyerAction(record.id, action),
                  "Buyer action simulated.",
                )
              }
            />
          )}
          {record.acceptance && (
            <PoQuantityTracker
              po={record}
              permissions={permissions}
              delay={1}
            />
          )}
          <RecordNextSteps
            steps={getPoNextSteps(record, permissions)}
            delay={2}
          />
          <RecordActivityCard
            entries={record.activity}
            actorLabels={PO_ACTOR_LABELS}
            ariaLabel={`Activity for ${record.id}`}
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "withdraw_change"}
        title="Withdraw your change request?"
        description={
          record.status === "change_requested" &&
          permissions.respondDeadlinePassed
            ? "The acceptance window has already closed, so the order will expire once you withdraw."
            : "The original terms apply again. You can send a new request later."
        }
        confirmLabel="Withdraw request"
        tone="danger"
        loading={busy === "withdraw_change"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "withdraw_change",
            () =>
              purchaseOrdersService.withdrawChange(record.id, record.status),
            "Change request withdrawn.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "replacement"}
        title={`Ship ${formatQuantity(rejected, record.unit)} as replacement?`}
        description="The rejected goods go back to you. The order reopens for one replacement shipment, then a new quality check."
        confirmLabel="Ship replacements"
        loading={busy === "replacement"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "replacement",
            () =>
              purchaseOrdersService.resolveRejection(
                record.id,
                "replacement",
                record.status,
              ),
            "Order reopened — create the replacement shipment.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "credit_note"}
        title="Settle with a credit note?"
        description={`You'll invoice only the accepted quantity. The ${formatQuantity(rejected, record.unit)} rejected won't be paid.`}
        confirmLabel="Use credit note"
        loading={busy === "credit_note"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "credit_note",
            () =>
              purchaseOrdersService.resolveRejection(
                record.id,
                "credit_note",
                record.status,
              ),
            "Credit note recorded. You can now submit the invoice.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "reminder"}
        title="Send a payment reminder?"
        description="Finance gets an email with the invoice and due date. You can send one reminder every 24 hours."
        confirmLabel="Send reminder"
        loading={busy === "reminder"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "reminder",
            () =>
              purchaseOrdersService.sendPaymentReminder(
                record.id,
                record.status,
              ),
            "Reminder sent to the buyer's finance team.",
          )
        }
      />

      {state.refreshing && (
        <span className="sr-only" role="status">
          Refreshing…
        </span>
      )}
    </RecordPage>
  );
};

export default PurchaseOrderDetails;
