import { ChatIcon, ReceiptIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import Button from "@/components/ui/Button";
import { APP_ROUTES } from "@/constants/routes";
import InvoiceDemoControls from "@/features/invoice/components/InvoiceDemoControls";
import InvoiceDocumentsCard from "@/features/invoice/components/InvoiceDocumentsCard";
import InvoicePageHeader from "@/features/invoice/components/InvoicePageHeader";
import InvoiceStatusHero from "@/features/invoice/components/InvoiceStatusHero";
import InvoiceSummaryCard from "@/features/invoice/components/InvoiceSummaryCard";
import { INVOICE_ACTOR_LABELS } from "@/features/invoice/constants";
import { invoicesService } from "@/features/invoice/invoices.service";
import type { InvoiceDemoAction, InvoiceView } from "@/features/invoice/types";
import {
  getInvoiceActivity,
  getInvoiceNextSteps,
  getInvoicePermissions,
  getInvoiceProgress,
} from "@/features/invoice/utils";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import SupportRelatedTickets from "@/features/support/components/SupportRelatedTickets";
import { useInvoiceDetails } from "@/hooks/useInvoiceDetails";
import { useSupportNavigation } from "@/hooks/useSupportNavigation";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

type BusyKey = "withdraw" | "remind" | InvoiceDemoAction | null;

const DEMO_NOTICES: Record<InvoiceDemoAction, string> = {
  invoice_approve: "Finance approved the invoice. Payment is scheduled.",
  invoice_reject:
    "Finance returned the invoice. Re-issue it with a new number.",
  invoice_expire: "The invoice window has closed.",
  invoice_extend: "Finance reopened the invoice window for 7 days.",
  payment_overdue: "The payment due date has passed.",
  pay: "Payment released. The bank reference is on the invoice.",
};

const InvoiceDetails: FC = () => {
  const { invoiceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { raiseTicket } = useSupportNavigation();
  const { state, refresh, retry, apply } = useInvoiceDetails(invoiceId);

  const [busy, setBusy] = useState<BusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Invoice"
        id={invoiceId}
        icon={ReceiptIcon}
        backTo={APP_ROUTES.invoices}
        backLabel="Back to invoices"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getInvoicePermissions(record);
  const progress = getInvoiceProgress(record);

  const run = async (
    key: Exclude<BusyKey, null>,
    action: () => Promise<InvoiceView>,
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
      <title>{`${record.invoice.number} · Invoices · Supplier Portal`}</title>

      <InvoicePageHeader
        view={record}
        eyebrow="Invoice"
        backTo={APP_ROUTES.invoices}
        backLabel="Back to invoices"
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              raiseTicket({
                category: "invoice",
                ref: record.invoice.number,
                subject: `Query about invoice ${record.invoice.number}`,
              })
            }
          >
            <ChatIcon className="size-4" />
            Ask finance
          </Button>
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <InvoiceStatusHero
        view={record}
        permissions={permissions}
        busy={busy !== null}
        reminding={busy === "remind"}
        onWithdraw={() => {
          setError(null);
          setWithdrawOpen(true);
        }}
        onRemind={() =>
          run(
            "remind",
            () => invoicesService.sendPaymentReminder(record),
            "Reminder sent to the buyer's finance team.",
          )
        }
      />

      <RecordProgress
        steps={progress.steps}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel="Invoice progress"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <InvoiceSummaryCard
            view={record}
            permissions={permissions}
            delay={1}
          />
          <InvoiceDocumentsCard view={record} delay={2} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <InvoiceDemoControls
              view={record}
              permissions={permissions}
              busyAction={
                busy && busy !== "withdraw" && busy !== "remind" ? busy : null
              }
              onAction={(action) =>
                run(
                  action,
                  () => invoicesService.demoAction(record, action),
                  DEMO_NOTICES[action],
                )
              }
            />
          )}
          <RecordNextSteps
            steps={getInvoiceNextSteps(record, permissions)}
            delay={1}
          />
          <RecordActivityCard
            entries={getInvoiceActivity(record)}
            actorLabels={INVOICE_ACTOR_LABELS}
            ariaLabel={`Activity for invoice ${record.invoice.number}`}
            delay={2}
          />
          <SupportRelatedTickets
            reference={record.invoice.number}
            category="invoice"
            subject={`Query about invoice ${record.invoice.number}`}
            noun="invoice"
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={withdrawOpen}
        title={`Withdraw ${record.invoice.number}?`}
        description="Finance stops reviewing it and the order goes back to “ready to invoice”. Submit a corrected invoice before the invoice deadline to get paid."
        confirmLabel="Withdraw invoice"
        cancelLabel="Keep invoice"
        tone="danger"
        loading={busy === "withdraw"}
        onCancel={() => {
          if (!busy) setWithdrawOpen(false);
        }}
        onConfirm={() =>
          run(
            "withdraw",
            () => invoicesService.withdrawInvoice(record),
            `Invoice ${record.invoice.number} withdrawn. Re-issue it when it's ready.`,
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

export default InvoiceDetails;
