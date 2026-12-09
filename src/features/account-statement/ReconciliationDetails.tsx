import { ReceiptIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import TextAreaField from "@/components/ui/TextAreaField";
import { APP_ROUTES } from "@/constants/routes";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconBalanceCard from "@/features/account-statement/components/ReconBalanceCard";
import ReconConversationCard from "@/features/account-statement/components/ReconConversationCard";
import ReconDemoControls from "@/features/account-statement/components/ReconDemoControls";
import ReconItemsCard from "@/features/account-statement/components/ReconItemsCard";
import ReconPageHeader from "@/features/account-statement/components/ReconPageHeader";
import ReconStatusHero from "@/features/account-statement/components/ReconStatusHero";
import {
  RECON_ACTOR_LABELS,
  RECON_LIMITS,
} from "@/features/account-statement/constants";
import type {
  ReconBusyKey,
  ReconDemoAction,
  Reconciliation,
} from "@/features/account-statement/types";
import {
  getReconNextSteps,
  getReconPermissions,
  getReconProgress,
  validateWithdrawReason,
} from "@/features/account-statement/utils";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import { useReconciliationDetails } from "@/hooks/useReconciliationDetails";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const DEMO_NOTICES: Record<ReconDemoAction, string> = {
  request_info: "ARB finance asked for more information.",
  propose: "ARB finance proposed an adjustment. Review it line by line.",
  close_no_change: "ARB finance closed the case — their books are unchanged.",
  pass_deadline: "The reply deadline has passed.",
  deem_accepted: "No reply in time — ARB posted the proposal as accepted.",
  approve_escalation:
    "The controller approved your escalation. Adjustment posted.",
  reject_escalation: "The controller upheld ARB's ledger. The case is closed.",
};

const ReconciliationDetails: FC = () => {
  const { reconId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, refresh, retry, apply } = useReconciliationDetails(reconId);

  const [busy, setBusy] = useState<ReconBusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawReason, setWithdrawReason] = useState("");

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Reconciliation"
        id={reconId}
        icon={ReceiptIcon}
        backTo={APP_ROUTES.reconciliations}
        backLabel="Back to reconciliations"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getReconPermissions(record);
  const progress = getReconProgress(record, permissions);

  const run = async (
    key: Exclude<ReconBusyKey, null>,
    action: () => Promise<Reconciliation>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
      setWithdrawOpen(false);
      setWithdrawReason("");
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) {
        setWithdrawOpen(false);
        refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <RecordPage>
      <title>{`${record.id} · Reconciliation · Supplier Portal`}</title>

      <ReconPageHeader
        record={record}
        eyebrow="Account reconciliation"
        backTo={APP_ROUTES.reconciliations}
        backLabel="Back to reconciliations"
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <ReconStatusHero
        record={record}
        permissions={permissions}
        busy={busy !== null}
        onWithdraw={() => {
          setError(null);
          setWithdrawOpen(true);
        }}
      />

      <RecordProgress
        steps={progress.steps}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel="Reconciliation progress"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <ReconBalanceCard
            record={record}
            permissions={permissions}
            delay={1}
          />
          <ReconItemsCard record={record} delay={2} />
          <ReconConversationCard record={record} delay={3} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <ReconDemoControls
              record={record}
              permissions={permissions}
              busyAction={busy && busy !== "withdraw" ? busy : null}
              onAction={(action) =>
                run(
                  action,
                  () => accountStatementService.demoAction(record.id, action),
                  DEMO_NOTICES[action],
                )
              }
            />
          )}
          <RecordNextSteps
            steps={getReconNextSteps(record, permissions)}
            delay={1}
          />
          <RecordActivityCard
            entries={record.activity}
            actorLabels={RECON_ACTOR_LABELS}
            ariaLabel={`Activity for ${record.id}`}
            delay={2}
          />
        </div>
      </div>

      <ConfirmDialog
        open={withdrawOpen}
        title={`Withdraw ${record.id}?`}
        description="ARB finance stops working on it and nothing changes on your statement. You can start a new reconciliation later."
        confirmLabel="Withdraw"
        cancelLabel="Keep it open"
        tone="danger"
        loading={busy === "withdraw"}
        confirmDisabled={!validateWithdrawReason(withdrawReason)}
        onCancel={() => {
          if (busy) return;
          setWithdrawOpen(false);
          setWithdrawReason("");
        }}
        onConfirm={() =>
          run(
            "withdraw",
            () =>
              accountStatementService.withdraw(
                record.id,
                withdrawReason,
                record.revision,
              ),
            "Reconciliation withdrawn. Nothing changed on your statement.",
          )
        }
      >
        <TextAreaField
          label="Reason *"
          rows={3}
          maxLength={RECON_LIMITS.maxNote}
          showCount
          value={withdrawReason}
          disabled={busy === "withdraw"}
          placeholder="e.g. Found the missing payment — it was credited to our other account."
          onChange={(event) => setWithdrawReason(event.target.value)}
        />
      </ConfirmDialog>

      {state.refreshing && (
        <span className="sr-only" role="status">
          Refreshing…
        </span>
      )}
    </RecordPage>
  );
};

export default ReconciliationDetails;
