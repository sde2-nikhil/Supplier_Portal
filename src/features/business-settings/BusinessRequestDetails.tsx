import { ChatIcon, ClipboardIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFacts from "@/components/record/RecordFacts";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import ButtonLink from "@/components/ui/ButtonLink";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import RequestChangeCard from "@/features/business-settings/components/requests/RequestChangeCard";
import RequestConversationCard from "@/features/business-settings/components/requests/RequestConversationCard";
import RequestDemoControls from "@/features/business-settings/components/requests/RequestDemoControls";
import RequestPageHeader from "@/features/business-settings/components/requests/RequestPageHeader";
import RequestStatusHero from "@/features/business-settings/components/requests/RequestStatusHero";
import {
  BUSINESS_LIMITS,
  PROGRESS_STEPS,
  REQUEST_ACTOR_LABELS,
  REQUEST_KIND_LABELS,
} from "@/features/business-settings/requestConstants";
import {
  getRequestNextSteps,
  getRequestPermissions,
  getRequestProgress,
  getRequestSupportPath,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessRequest,
  BusinessRequestBusyKey,
  BusinessRequestDemoAction,
} from "@/features/business-settings/types";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import { formatDate } from "@/utils/format.utils";
import { readNotice } from "@/utils/notice.utils";
import {
  getBusinessRequestActionPath,
  getBusinessRequestPath,
  getSettingsTabPath,
} from "@/utils/routes";
import { useEffect, useState, type FC } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useBusinessRequestDetails } from "@/hooks/useBusinessRequestDetails";

const DEMO_NOTICES: Record<BusinessRequestDemoAction, string> = {
  request_info:
    "ARB asked for more information — reply to keep the review going.",
  verify_bank: "Test deposit matched. ARB finance can now approve the account.",
  fail_bank: "The test deposit bounced, so ARB rejected the account.",
  approve: "ARB approved the request. The change is now live.",
  reject: "ARB rejected the request. You can fix it and resubmit.",
  accept_invite: "Your colleague accepted and is now on the team.",
  decline_invite: "Your colleague declined the invitation.",
  expire_invite: "The invitation expired without being accepted.",
};

const BACK_TO = getSettingsTabPath("requests");
const BACK_LABEL = "Back to change requests";

type Dialog = "withdraw" | "resend" | null;

const BusinessRequestDetails: FC = () => {
  const { requestId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, refresh, retry, apply } = useBusinessRequestDetails(requestId);

  const [busy, setBusy] = useState<BusinessRequestBusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Request"
        id={requestId}
        icon={ClipboardIcon}
        backTo={BACK_TO}
        backLabel={BACK_LABEL}
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getRequestPermissions(record);
  const progress = getRequestProgress(record);
  const isInvite = record.kind === "invite";

  const run = async (
    key: Exclude<BusinessRequestBusyKey, null>,
    action: () => Promise<BusinessRequest>,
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
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) {
        setDialog(null);
        refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  const facts = [
    { label: "Type", value: REQUEST_KIND_LABELS[record.kind] },
    { label: "Raised", value: formatDate(record.createdAt) },
    { label: "Last updated", value: formatDate(record.lastUpdated) },
    isInvite
      ? {
          label: "Link valid until",
          value: permissions.isOpen ? formatDate(record.expiresAt) : null,
        }
      : {
          label: "Decision due",
          value: permissions.isOpen ? formatDate(record.reviewDueAt) : null,
        },
    ...(record.resubmittedFrom
      ? [
          {
            label: "Replaces",
            value: (
              <Link
                to={getBusinessRequestPath(record.resubmittedFrom)}
                viewTransition
                className="font-medium underline underline-offset-2"
              >
                {record.resubmittedFrom}
              </Link>
            ),
          },
        ]
      : []),
  ];

  return (
    <RecordPage>
      <title>{`${record.id} · Business settings · Supplier Portal`}</title>

      <RequestPageHeader
        record={record}
        eyebrow={isInvite ? "Team invitation" : "Change request"}
        backTo={BACK_TO}
        backLabel={BACK_LABEL}
        actions={
          !isInvite && (
            <ButtonLink
              to={getRequestSupportPath(record)}
              variant="secondary"
              viewTransition
            >
              <ChatIcon className="size-4" />
              Ask support
            </ButtonLink>
          )
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <RequestStatusHero
        record={record}
        permissions={permissions}
        busy={busy !== null}
        onWithdraw={() => {
          setError(null);
          setDialog("withdraw");
        }}
        onResend={() => {
          setError(null);
          setDialog("resend");
        }}
      />

      <RecordProgress
        steps={PROGRESS_STEPS[record.kind]}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel="Request progress"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <RequestChangeCard record={record} delay={1} />
          <RequestConversationCard
            record={record}
            delay={2}
            footer={
              permissions.canRespond && (
                <ButtonLink
                  to={getBusinessRequestActionPath(record.id, "respond")}
                  viewTransition
                >
                  Reply to ARB
                </ButtonLink>
              )
            }
          />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <RequestDemoControls
              record={record}
              busyAction={
                busy && busy !== "withdraw" && busy !== "resend" ? busy : null
              }
              onAction={(action) =>
                run(
                  action,
                  () => businessRequestsService.demoAction(record.id, action),
                  DEMO_NOTICES[action],
                )
              }
            />
          )}
          <RecordSectionCard title="Details" delay={1}>
            <RecordFacts items={facts} className="sm:grid-cols-1" />
          </RecordSectionCard>
          <RecordNextSteps steps={getRequestNextSteps(record)} delay={2} />
          <RecordActivityCard
            entries={record.activity}
            actorLabels={REQUEST_ACTOR_LABELS}
            ariaLabel={`Activity for ${record.id}`}
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "withdraw"}
        title={isInvite ? "Cancel this invitation?" : `Withdraw ${record.id}?`}
        description={
          isInvite
            ? "The invite link stops working straight away. You can invite them again later."
            : "ARB stops reviewing it and nothing on your profile changes. You can start a new request later."
        }
        confirmLabel={isInvite ? "Cancel invitation" : "Withdraw request"}
        cancelLabel="Keep it"
        tone="danger"
        loading={busy === "withdraw"}
        onCancel={() => {
          if (!busy) setDialog(null);
        }}
        onConfirm={() =>
          run(
            "withdraw",
            () => businessRequestsService.withdraw(record.id, record.revision),
            isInvite
              ? "Invitation cancelled."
              : "Request withdrawn. Nothing was changed.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "resend"}
        title="Resend the invitation?"
        description={`They get a fresh link valid for ${BUSINESS_LIMITS.inviteDays} days. This is send ${record.sendCount + 1} of ${BUSINESS_LIMITS.maxResends}.`}
        confirmLabel="Resend"
        cancelLabel="Not now"
        loading={busy === "resend"}
        onCancel={() => {
          if (!busy) setDialog(null);
        }}
        onConfirm={() =>
          run(
            "resend",
            () => businessRequestsService.resend(record.id, record.revision),
            "Invitation sent again.",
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

export default BusinessRequestDetails;
