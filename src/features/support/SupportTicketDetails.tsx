import { ChatIcon, DocumentIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import ButtonLink from "@/components/ui/ButtonLink";
import { APP_ROUTES } from "@/constants/routes";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import SupportConversationCard from "@/features/support/components/SupportConversationCard";
import SupportDemoControls from "@/features/support/components/SupportDemoControls";
import SupportFeedbackCard from "@/features/support/components/SupportFeedbackCard";
import SupportPageHeader from "@/features/support/components/SupportPageHeader";
import SupportReplyComposer, {
  SUPPORT_REPLY_INPUT_ID,
} from "@/features/support/components/SupportReplyComposer";
import SupportStatusHero from "@/features/support/components/SupportStatusHero";
import SupportTicketFactsCard from "@/features/support/components/SupportTicketFactsCard";
import { SUPPORT_ACTOR_LABELS } from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  SupportBusyKey,
  SupportDemoAction,
  SupportTicket,
} from "@/features/support/types";
import {
  getRelatedLink,
  getSupportNextSteps,
  getSupportPermissions,
  getSupportProgress,
  SUPPORT_PROGRESS_STEPS,
} from "@/features/support/utils";
import { useSupportTicketDetails } from "@/hooks/useSupportTicketDetails";
import { formatDate } from "@/utils/format.utils";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const DEMO_NOTICES: Record<SupportDemoAction, string> = {
  request_info: "ARB support asked you for more information — reply below.",
  post_update: "ARB support posted an update.",
  resolve:
    "ARB support marked the ticket resolved. Confirm the fix or reopen it.",
  breach_target: "The response target passed — you can now escalate.",
  auto_close:
    "Seven days passed without a reopen — the ticket closed automatically.",
};

type Dialog = "withdraw" | "confirm" | null;

const SupportTicketDetails: FC = () => {
  const { ticketId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, refresh, retry, apply } = useSupportTicketDetails(ticketId);

  const [busy, setBusy] = useState<SupportBusyKey>(null);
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
        noun="Support ticket"
        id={ticketId}
        icon={ChatIcon}
        backTo={APP_ROUTES.support}
        backLabel="Back to support tickets"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getSupportPermissions(record);
  const progress = getSupportProgress(record);
  const relatedLink = getRelatedLink(record);

  const run = async (
    key: Exclude<SupportBusyKey, null>,
    action: () => Promise<SupportTicket>,
    success: string,
  ): Promise<boolean> => {
    if (busy) return false;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
      setDialog(null);
      return true;
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) {
        setDialog(null);
        refresh();
      }
      return false;
    } finally {
      setBusy(null);
    }
  };

  const focusReply = () => {
    const input = document.getElementById(SUPPORT_REPLY_INPUT_ID);
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  };

  const conversationFooter = permissions.canReply ? (
    <SupportReplyComposer
      key={record.id}
      awaitingReply={record.status === "awaiting_reply"}
      busy={busy === "reply"}
      disabled={busy !== null && busy !== "reply"}
      onSend={(values) =>
        run(
          "reply",
          () => supportTicketsService.reply(record.id, values, record.revision),
          record.status === "awaiting_reply"
            ? "Answer sent. The ticket is back with ARB support."
            : "Message added to the ticket.",
        )
      }
    />
  ) : record.status === "resolved" ? (
    <RecordCallout
      tone="success"
      title="Replies are paused while the ticket is resolved"
    >
      Confirm it's fixed, or reopen the ticket to carry on the conversation.
    </RecordCallout>
  ) : (
    <RecordCallout tone="neutral" title="This conversation is closed">
      {permissions.canReopen
        ? `You can reopen it until ${formatDate(permissions.reopenUntil)}, or raise a follow-up ticket.`
        : "Raise a follow-up ticket if you need more help."}
    </RecordCallout>
  );

  return (
    <RecordPage>
      <title>{`${record.id} · Support · Supplier Portal`}</title>

      <SupportPageHeader
        record={record}
        eyebrow="Support ticket"
        backTo={APP_ROUTES.support}
        backLabel="Back to support tickets"
        actions={
          record.relatedDocument &&
          relatedLink && (
            <ButtonLink to={relatedLink} variant="secondary" viewTransition>
              <DocumentIcon className="size-4" />
              Open {record.relatedDocument}
            </ButtonLink>
          )
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <SupportStatusHero
        record={record}
        permissions={permissions}
        busy={busy !== null}
        onReply={focusReply}
        onConfirm={() => {
          setError(null);
          setDialog("confirm");
        }}
        onWithdraw={() => {
          setError(null);
          setDialog("withdraw");
        }}
      />

      <RecordProgress
        steps={SUPPORT_PROGRESS_STEPS}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel="Support ticket progress"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <SupportConversationCard
            record={record}
            footer={conversationFooter}
            delay={1}
          />
          <SupportFeedbackCard
            record={record}
            permissions={permissions}
            busy={busy === "feedback"}
            disabled={busy !== null && busy !== "feedback"}
            onSubmit={(values) =>
              run(
                "feedback",
                () =>
                  supportTicketsService.giveFeedback(
                    record.id,
                    values,
                    record.revision,
                  ),
                "Thanks — your feedback helps us improve support.",
              )
            }
            delay={2}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <SupportDemoControls
              record={record}
              permissions={permissions}
              busyAction={
                busy &&
                busy !== "reply" &&
                busy !== "confirm" &&
                busy !== "withdraw" &&
                busy !== "feedback"
                  ? busy
                  : null
              }
              onAction={(action) =>
                run(
                  action,
                  () => supportTicketsService.demoAction(record.id, action),
                  DEMO_NOTICES[action],
                )
              }
            />
          )}
          <SupportTicketFactsCard record={record} delay={1} />
          <RecordNextSteps
            steps={getSupportNextSteps(record, permissions)}
            delay={2}
          />
          <RecordActivityCard
            entries={record.activity}
            actorLabels={SUPPORT_ACTOR_LABELS}
            ariaLabel={`Activity for ${record.id}`}
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "withdraw"}
        title={`Withdraw ${record.id}?`}
        description="Withdraw only if you no longer need help. The ticket closes and can't be reopened."
        confirmLabel="Withdraw ticket"
        cancelLabel="Keep ticket"
        tone="danger"
        loading={busy === "withdraw"}
        onCancel={() => {
          if (!busy) setDialog(null);
        }}
        onConfirm={() =>
          run(
            "withdraw",
            () => supportTicketsService.withdraw(record.id, record.revision),
            "Ticket withdrawn. Raise a new one if the problem comes back.",
          )
        }
      />

      <ConfirmDialog
        open={dialog === "confirm"}
        title="Confirm it's fixed?"
        description={`The ticket closes. You can still reopen it until ${formatDate(permissions.reopenUntil)}.`}
        confirmLabel="Yes, close ticket"
        cancelLabel="Not yet"
        loading={busy === "confirm"}
        onCancel={() => {
          if (!busy) setDialog(null);
        }}
        onConfirm={() =>
          run(
            "confirm",
            () =>
              supportTicketsService.confirmResolved(record.id, record.revision),
            "Ticket closed. Thanks for confirming!",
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

export default SupportTicketDetails;
