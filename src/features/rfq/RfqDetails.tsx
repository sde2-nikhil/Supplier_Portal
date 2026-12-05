import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PageNotice from "@/components/common/PageNotice";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { CheckCircleIcon, DocumentIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import { APP_ROUTES } from "@/constants/routes";
import RfqActivityCard from "@/features/rfq/components/RfqActivityCard";
import RfqCounterOfferCard from "@/features/rfq/components/RfqCounterOfferCard";
import RfqDemoControls from "@/features/rfq/components/RfqDemoControls";
import RfqNextSteps from "@/features/rfq/components/RfqNextSteps";
import RfqPageHeader from "@/features/rfq/components/RfqPageHeader";
import RfqProgress from "@/features/rfq/components/RfqProgress";
import RfqQuoteSummary from "@/features/rfq/components/RfqQuoteSummary";
import RfqRequirementCard from "@/features/rfq/components/RfqRequirementCard";
import RfqRevisionHistory from "@/features/rfq/components/RfqRevisionHistory";
import RfqStatusHero from "@/features/rfq/components/RfqStatusHero";
import RfqDetailsSkeleton from "@/features/rfq/components/skeleton/RfqDetailsSkeleton";
import { SHOW_RFQ_DEMO_CONTROLS } from "@/features/rfq/constants";
import { rfqService, RfqServiceError } from "@/features/rfq/rfq.service";
import type {
  BusyKey,
  DemoBuyerAction,
  Dialog,
  RfqItem,
} from "@/features/rfq/types";
import { useRfqDetails } from "@/features/rfq/useRfqDetails";
import {
  getRfqDeadline,
  getRfqPermissions,
  readNotice,
} from "@/features/rfq/utils";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const RfqDetails: FC = () => {
  const { rfqId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, refresh, retry, apply } = useRfqDetails(rfqId);

  const rfq = state.status === "success" ? state.rfq : null;
  const now = useNow(30_000, rfq ? getRfqDeadline(rfq) : null);

  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState<BusyKey>(null);
  const [error, setError] = useState<{
    message: string;
    stale: boolean;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status === "loading") {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <RfqDetailsSkeleton />
      </div>
    );
  }

  if (state.status === "not_found") {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <title>RFQ not found · Supplier Portal</title>
        <EmptyState
          icon={DocumentIcon}
          title="RFQ not found"
          description={`We couldn't find ${rfqId ? `"${rfqId}"` : "this RFQ"}. It may have been removed or the link is incorrect.`}
          action={{ label: "Back to RFQs", to: APP_ROUTES.rfqs }}
        />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <ErrorState message={state.message} onRetry={retry} />
      </div>
    );
  }

  const record = state.rfq;
  const permissions = getRfqPermissions(record, now);

  const run = async (
    key: Exclude<BusyKey, null>,
    action: () => Promise<RfqItem>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
      setDialog(null);
      setReason("");
    } catch (caught) {
      const stale =
        caught instanceof RfqServiceError && caught.code === "stale";
      setError({
        message:
          caught instanceof Error
            ? caught.message
            : "Something went wrong. Please try again.",
        stale,
      });
      setDialog(null);
      if (caught instanceof RfqServiceError && caught.code !== "validation")
        refresh();
    } finally {
      setBusy(null);
    }
  };

  const counterTotal = record.counterOffer
    ? formatCurrency(record.counterOffer.targetUnitRate, record.currency)
    : "";

  return (
    <div className={cn("rfq-page mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>{`${record.id} · RFQs · Supplier Portal`}</title>

      <RfqPageHeader
        rfq={record}
        permissions={permissions}
        now={now}
        eyebrow="RFQ details"
        backTo={APP_ROUTES.rfqs}
        backLabel="Back to RFQs"
      />

      {notice && (
        <PageNotice
          tone="success"
          icon={CheckCircleIcon}
          className="animate-fade-up"
        >
          {notice}
        </PageNotice>
      )}

      {error && (
        <Alert className="animate-fade-up">
          {error.message}
          {error.stale && (
            <button
              type="button"
              onClick={refresh}
              className="ml-2 font-medium underline"
            >
              Reload
            </button>
          )}
        </Alert>
      )}

      <RfqStatusHero
        rfq={record}
        permissions={permissions}
        busy={busy !== null}
        onWithdraw={() => {
          setReason("");
          setDialog("withdraw");
        }}
        onDiscardDraft={() => setDialog("discard")}
      />

      <div className="animate-fade-up rounded-2xl border border-border bg-surface px-4 py-5 sm:px-6">
        <RfqProgress status={permissions.displayStatus} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          {record.counterOffer && (
            <RfqCounterOfferCard
              rfq={record}
              permissions={permissions}
              now={now}
              busy={busy !== null}
              onAccept={() => setDialog("accept")}
              onDecline={() => {
                setReason("");
                setDialog("decline");
              }}
              delay={1}
            />
          )}
          <RfqQuoteSummary rfq={record} delay={2} />
          <RfqRequirementCard rfq={record} delay={3} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_RFQ_DEMO_CONTROLS && (
            <RfqDemoControls
              rfq={record}
              permissions={permissions}
              busyAction={
                busy &&
                ["review", "counter", "award", "reject", "expire"].includes(
                  busy,
                )
                  ? (busy as DemoBuyerAction)
                  : null
              }
              onAction={(action) =>
                run(
                  action,
                  () => rfqService.demoBuyerAction(record.id, action),
                  "Buyer action simulated.",
                )
              }
            />
          )}
          <RfqNextSteps rfq={record} permissions={permissions} delay={2} />
          <RfqRevisionHistory rfq={record} delay={3} />
          <RfqActivityCard rfq={record} delay={4} />
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "withdraw"}
        title="Withdraw quotation?"
        description="The buyer will no longer consider your offer. You can't undo this."
        confirmLabel="Withdraw quotation"
        tone="danger"
        loading={busy === "withdraw"}
        confirmDisabled={reason.trim().length < 5}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "withdraw",
            () => rfqService.withdrawQuote(record.id, reason, record.status),
            "Quotation withdrawn.",
          )
        }
      >
        <TextAreaField
          label="Reason for the buyer *"
          value={reason}
          maxLength={500}
          showCount
          placeholder="e.g. Raw material price changed"
          onChange={(event) => setReason(event.target.value)}
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "discard"}
        title="Discard draft?"
        description="Your saved values will be deleted. The RFQ stays open for quoting."
        confirmLabel="Discard draft"
        tone="danger"
        loading={busy === "discard"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "discard",
            () => rfqService.discardDraft(record.id, record.status),
            "Draft discarded.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "accept"}
        title={`Accept ${counterTotal} per ${record.unit}?`}
        description="A new revision is sent at the buyer's target price. Other terms stay the same."
        confirmLabel="Accept and send"
        loading={busy === "accept"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "accept",
            () => rfqService.acceptCounterOffer(record.id, record.status),
            "Counter-offer accepted. A new revision was sent to the buyer.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "decline"}
        title="Keep your current price?"
        description="The buyer will evaluate your latest quotation as it is."
        confirmLabel="Send reply"
        loading={busy === "decline"}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          run(
            "decline",
            () =>
              rfqService.declineCounterOffer(record.id, reason, record.status),
            "Reply sent. Your current quotation stands.",
          )
        }
      >
        <TextAreaField
          label="Message to the buyer (optional)"
          value={reason}
          maxLength={500}
          showCount
          placeholder="e.g. Our price already reflects the best possible terms."
          onChange={(event) => setReason(event.target.value)}
        />
      </ConfirmDialog>

      {state.refreshing && (
        <span className="sr-only" role="status">
          Refreshing…
        </span>
      )}

      {!permissions.canQuote &&
        !permissions.canRevise &&
        permissions.displayStatus === "expired" && (
          <div className="flex justify-center">
            <Button
              variant="secondary"
              onClick={() =>
                navigate(APP_ROUTES.rfqs, { viewTransition: true })
              }
            >
              Back to RFQs
            </Button>
          </div>
        )}
    </div>
  );
};

export default RfqDetails;
