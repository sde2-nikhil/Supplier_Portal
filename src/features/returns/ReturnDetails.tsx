import { ChatIcon, ReturnIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import { APP_ROUTES } from "@/constants/routes";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import ReturnClaimCard from "@/features/returns/components/ReturnClaimCard";
import ReturnClosureCard from "@/features/returns/components/ReturnClosureCard";
import ReturnDemoControls from "@/features/returns/components/ReturnDemoControls";
import ReturnPageHeader from "@/features/returns/components/ReturnPageHeader";
import ReturnResponseCard from "@/features/returns/components/ReturnResponseCard";
import ReturnStatusHero from "@/features/returns/components/ReturnStatusHero";
import {
  RETURN_ACTOR_LABELS,
  RETURN_LIMITS,
} from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  ReturnBusyKey,
  ReturnCase,
  ReturnDemoAction,
} from "@/features/returns/types";
import {
  getReturnNextSteps,
  getReturnPermissions,
  getReturnProgress,
  validateCancelReason,
} from "@/features/returns/utils";
import SupportRelatedTickets from "@/features/support/components/SupportRelatedTickets";
import { useReturnDetails } from "@/hooks/useReturnDetails";
import { useSupportNavigation } from "@/hooks/useSupportNavigation";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const DEMO_NOTICES: Record<ReturnDemoAction, string> = {
  expire_response: "Deadline passed — the buyer can now debit the claim.",
  auto_debit: "The buyer debited the full claim value.",
  uphold_claim: "ARB quality rejected your dispute. You have 3 days to settle.",
  withdraw_claim: "ARB quality accepted your dispute — the claim is withdrawn.",
  approve_credit: "Finance approved the credit note and posted the adjustment.",
  reject_credit: "Finance returned the credit note. Send a corrected one.",
  receive_replacement: "The buyer received the replacement goods.",
  accept_capa:
    "ARB quality accepted your corrective action. Case fully closed.",
  rework_capa: "ARB quality asked you to rework the corrective action.",
  accept_reopen: "The buyer accepted your reopen request.",
  decline_reopen: "The buyer declined your reopen request.",
};

const ReturnDetails: FC = () => {
  const { returnId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { raiseTicket } = useSupportNavigation();
  const { state, refresh, retry, apply } = useReturnDetails(returnId);

  const [busy, setBusy] = useState<ReturnBusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Return case"
        id={returnId}
        icon={ReturnIcon}
        backTo={APP_ROUTES.returns}
        backLabel="Back to returns"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getReturnPermissions(record);
  const progress = getReturnProgress(record);

  const run = async (
    key: Exclude<ReturnBusyKey, null>,
    action: () => Promise<ReturnCase>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
      setCancelOpen(false);
      setCancelReason("");
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) {
        setCancelOpen(false);
        refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <RecordPage>
      <title>{`${record.id} · Returns · Supplier Portal`}</title>

      <ReturnPageHeader
        record={record}
        eyebrow="Return case"
        backTo={APP_ROUTES.returns}
        backLabel="Back to returns"
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              raiseTicket({
                category: "return",
                ref: record.id,
                subject: `Query about ${record.id}`,
              })
            }
          >
            <ChatIcon className="size-4" />
            Ask a question
          </Button>
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <ReturnStatusHero
        record={record}
        permissions={permissions}
        busy={busy !== null}
        onCancel={() => {
          setError(null);
          setCancelOpen(true);
        }}
      />

      <RecordProgress
        steps={progress.steps}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel="Return case progress"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <ReturnClosureCard
            record={record}
            permissions={permissions}
            delay={1}
          />
          <ReturnResponseCard record={record} delay={1} />
          <ReturnClaimCard record={record} delay={2} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <ReturnDemoControls
              record={record}
              permissions={permissions}
              busyAction={busy && busy !== "cancel" ? busy : null}
              onAction={(action) =>
                run(
                  action,
                  () => returnsService.demoAction(record.id, action),
                  DEMO_NOTICES[action],
                )
              }
            />
          )}
          <RecordNextSteps
            steps={getReturnNextSteps(record, permissions)}
            delay={1}
          />
          <RecordActivityCard
            entries={record.activity}
            actorLabels={RETURN_ACTOR_LABELS}
            ariaLabel={`Activity for ${record.id}`}
            delay={2}
          />
          <SupportRelatedTickets
            reference={record.id}
            category="return"
            subject={`Query about ${record.id}`}
            noun="return case"
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title={`Cancel ${record.id}?`}
        description="Only cancel a self-report raised by mistake. The quantity becomes returnable again on the purchase order."
        confirmLabel="Cancel self-report"
        cancelLabel="Keep case"
        tone="danger"
        loading={busy === "cancel"}
        confirmDisabled={!validateCancelReason(cancelReason)}
        onCancel={() => {
          if (busy) return;
          setCancelOpen(false);
          setCancelReason("");
        }}
        onConfirm={() =>
          run(
            "cancel",
            () =>
              returnsService.cancel(record.id, cancelReason, record.revision),
            "Self-report cancelled. Nothing is due on this case.",
          )
        }
      >
        <TextAreaField
          label="Reason *"
          rows={3}
          maxLength={RETURN_LIMITS.maxNote}
          showCount
          value={cancelReason}
          disabled={busy === "cancel"}
          placeholder="e.g. Raised against the wrong order — the sleeves were the right size."
          onChange={(event) => setCancelReason(event.target.value)}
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

export default ReturnDetails;
