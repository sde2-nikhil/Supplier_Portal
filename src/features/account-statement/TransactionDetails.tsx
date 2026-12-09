import { ChatIcon, WalletIcon } from "@/assets/icons/icons";
import DownloadButton from "@/components/common/DownloadButton";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFacts from "@/components/record/RecordFacts";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RecordProgress from "@/components/record/RecordProgress";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import ButtonLink from "@/components/ui/ButtonLink";
import TextLink from "@/components/ui/TextLink";
import { APP_ROUTES } from "@/constants/routes";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconStatusBadge from "@/features/account-statement/components/ReconStatusBadge";
import TransactionSettlementCard from "@/features/account-statement/components/TransactionSettlementCard";
import TransactionStatusBadge from "@/features/account-statement/components/TransactionStatusBadge";
import TransactionStatusHero from "@/features/account-statement/components/TransactionStatusHero";
import {
  downloadTransactionSummary,
  formatSigned,
  getTransactionProgress,
  netAmount,
  reconTitle,
  transactionLabel,
  transactionTitle,
} from "@/features/account-statement/utils";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import { useTransactionDetails } from "@/hooks/useTransactionDetails";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  getPurchaseOrderDetailsPath,
  getReconciliationCreatePath,
  getReconciliationDetailsPath,
  getReturnDetailsPath,
} from "@/utils/routes";
import { useState, type FC } from "react";
import { useParams } from "react-router-dom";

const TransactionDetails: FC = () => {
  const { transactionId } = useParams();
  const { state, refresh, retry, apply } = useTransactionDetails(transactionId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Transaction"
        id={transactionId}
        icon={WalletIcon}
        backTo={APP_ROUTES.accountStatement}
        backLabel="Back to account statement"
        onRetry={retry}
      />
    );
  }

  const view = state.record;
  const { transaction: t, currency } = view;
  const progress = getTransactionProgress(view);

  const confirmReceipt = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      apply(await accountStatementService.confirmReceipt(t.id));
      setNotice("Receipt confirmed. ARB finance can see it on their side too.");
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <RecordPage>
      <title>{`${t.reference} · Account statement · Supplier Portal`}</title>

      <RecordPageHeader
        eyebrow={transactionLabel(t.type)}
        title={transactionTitle(view)}
        reference={`${t.reference} · ${view.company?.name ?? "ARB"}`}
        backTo={APP_ROUTES.accountStatement}
        backLabel="Back to account statement"
        meta={
          <>
            <TransactionStatusBadge status={view.status} />
            <span>{formatDate(t.date)}</span>
          </>
        }
        actions={
          <DownloadButton
            label="Entry summary"
            variant="secondary"
            onDownload={() => downloadTransactionSummary(view)}
          />
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <TransactionStatusHero
        view={view}
        busy={busy}
        onConfirmReceipt={confirmReceipt}
      />

      {progress && (
        <RecordProgress
          steps={progress.steps}
          current={progress.current}
          failed={progress.failed}
          failedLabel={progress.label}
          ariaLabel={`${transactionLabel(t.type)} progress`}
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <TransactionSettlementCard view={view} delay={1} />

          <RecordSectionCard title="Entry details" delay={2}>
            <RecordFacts
              items={[
                { label: "Reference", value: t.reference },
                { label: "Posted on", value: formatDate(t.date) },
                { label: "Details", value: t.description, wide: true },
                {
                  label: "Amount",
                  value: (
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(view.amount, currency)}
                    </span>
                  ),
                },
                {
                  label: "Effect on what ARB owes you",
                  value: (
                    <span className="tabular-nums">
                      {formatSigned(netAmount(t), currency)}
                    </span>
                  ),
                },
                ...(t.dueDate
                  ? [{ label: "Due date", value: formatDate(t.dueDate) }]
                  : []),
                ...(t.purchaseOrderId
                  ? [
                      {
                        label: "Purchase order",
                        value: (
                          <TextLink
                            to={getPurchaseOrderDetailsPath(t.purchaseOrderId)}
                            viewTransition
                          >
                            {t.purchaseOrderId}
                          </TextLink>
                        ),
                      },
                    ]
                  : []),
                ...(t.bankReference
                  ? [{ label: "Bank reference (UTR)", value: t.bankReference }]
                  : []),
                ...(t.returnId
                  ? [
                      {
                        label: "Return case",
                        value: (
                          <TextLink
                            to={getReturnDetailsPath(t.returnId)}
                            viewTransition
                          >
                            {t.returnId}
                          </TextLink>
                        ),
                      },
                    ]
                  : []),
                { label: "ARB company", value: view.company?.name },
              ]}
            />
          </RecordSectionCard>
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          <RecordSectionCard title="Queries" delay={1}>
            <div className="space-y-4">
              {view.openQuery ? (
                <RecordCallout
                  tone="warning"
                  title={`Open query · ${view.openQuery.id}`}
                  meta={reconTitle(view.openQuery)}
                >
                  <ReconStatusBadge status={view.openQuery.status} />
                  <div className="mt-3">
                    <TextLink
                      to={getReconciliationDetailsPath(view.openQuery.id)}
                      viewTransition
                    >
                      Open the query
                    </TextLink>
                  </div>
                </RecordCallout>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-secondary-text">
                    Something wrong with this entry? Raise it with ARB finance
                    as part of a balance reconciliation.
                  </p>
                  {t.type !== "adjustment" && (
                    <ButtonLink
                      to={getReconciliationCreatePath({ txn: t.id })}
                      variant="secondary"
                      viewTransition
                      className="w-full"
                    >
                      <ChatIcon className="size-4" />
                      Raise a query
                    </ButtonLink>
                  )}
                </div>
              )}

              {view.pastQueries.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-secondary-text">
                    Earlier queries
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {view.pastQueries.map((record) => (
                      <li
                        key={record.id}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <TextLink
                          to={getReconciliationDetailsPath(record.id)}
                          viewTransition
                        >
                          {record.id}
                        </TextLink>
                        <ReconStatusBadge status={record.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </RecordSectionCard>
        </div>
      </div>

      {state.refreshing && (
        <span className="sr-only" role="status">
          Refreshing…
        </span>
      )}
    </RecordPage>
  );
};

export default TransactionDetails;
