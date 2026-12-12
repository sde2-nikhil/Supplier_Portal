import {
  AlertIcon,
  ChevronRightIcon,
  ClockIcon,
  DownloadIcon,
  PlusIcon,
} from "@/assets/icons/icons";
import ActionBanner from "@/components/common/ActionBanner";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import IconButton from "@/components/ui/IconButton";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import InvalidDateTransactionsNotice from "@/features/account-statement/components/InvalidDateTransactionsNotice";
import LatestPaymentCard from "@/features/account-statement/components/LatestPaymentCard";
import ReconciliationsPanel from "@/features/account-statement/components/ReconciliationsPanel";
import AccountStatementSkeleton from "@/features/account-statement/components/skeleton/AccountStatementSkeleton";
import StatementBalanceSummary from "@/features/account-statement/components/StatementBalanceSummary";
import StatementFilters from "@/features/account-statement/components/StatementFilters";
import TransactionHistoryPanel from "@/features/account-statement/components/TransactionHistoryPanel";
import TransactionStatusBadge from "@/features/account-statement/components/TransactionStatusBadge";
import { STATEMENT_ERROR } from "@/features/account-statement/constants";
import type {
  StatementRow,
  TransactionView,
} from "@/features/account-statement/types";
import {
  buildStatement,
  downloadStatementCsv,
  getDefaultPeriod,
  getReconPermissions,
  getTransactionView,
  isValidIsoDate,
  transactionLabel,
} from "@/features/account-statement/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import {
  getAccountTransactionPath,
  getReconciliationCreatePath,
  getReconciliationDetailsPath,
} from "@/utils/routes";
import { sanitizeId } from "@/utils/sanitize.utils";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const readDate = (raw: string | null, fallback: string) =>
  raw === null ? fallback : raw === "" || isValidIsoDate(raw) ? raw : fallback;

const AccountStatement: FC = () => {
  const navigate = useNavigate();
  const { state, retry } = useAsyncData(
    accountStatementService.getStatement,
    STATEMENT_ERROR,
  );

  const [params, setParams] = useSearchParams();
  const defaults = useMemo(() => getDefaultPeriod(), []);
  const companyId = sanitizeId(params.get("company"));
  const currency = sanitizeId(params.get("currency"));
  const fromDate = readDate(params.get("from"), defaults.from);
  const toDate = readDate(params.get("to"), defaults.to);

  const setParam = (key: string, value: string, fallback: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === fallback) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );

  const data = state.status === "success" ? state.data : undefined;
  const companies = data?.companies ?? [];
  const currencies = data?.currencies ?? [];

  const selectedCompany =
    companies.find((company) => company.id === companyId) ??
    companies.find((company) => company.id === data?.defaultCompanyId) ??
    companies[0];

  const selectedCurrency = currencies.includes(currency)
    ? currency
    : (currencies.find((item) => item === data?.defaultCurrency) ??
      currencies[0] ??
      "USD");

  const hasInvalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

  const result = useMemo(
    () =>
      data ? buildStatement(data, selectedCompany?.id, fromDate, toDate) : null,
    [data, selectedCompany?.id, fromDate, toDate],
  );

  const views = useMemo(() => {
    const map = new Map<string, TransactionView>();
    if (!data || !result) return map;
    for (const row of result.rows) {
      const view = getTransactionView(data, row.id);
      if (view) map.set(row.id, view);
    }
    return map;
  }, [data, result]);

  const latestPayment = useMemo(() => {
    if (!data || !selectedCompany) return undefined;
    const payment = data.transactions
      .filter(
        (transaction) =>
          transaction.companyId === selectedCompany.id &&
          transaction.type === "payment" &&
          isValidIsoDate(transaction.date),
      )
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))[0];
    return payment
      ? (getTransactionView(data, payment.id) ?? undefined)
      : undefined;
  }, [data, selectedCompany]);

  const companyRecons = useMemo(
    () =>
      data?.reconciliations.filter(
        (record) => record.companyId === selectedCompany?.id,
      ) ?? [],
    [data, selectedCompany?.id],
  );
  const actionable = useMemo(
    () =>
      data?.reconciliations.filter(
        (record) => getReconPermissions(record).needsAction,
      ) ?? [],
    [data],
  );

  const reconcilePath = getReconciliationCreatePath({
    company: selectedCompany?.id,
    from: fromDate || undefined,
    to: toDate || undefined,
  });

  const columns: readonly [
    ResponsiveColumn<StatementRow>,
    ...ResponsiveColumn<StatementRow>[],
  ] = [
    {
      key: "date-reference",
      header: "Date & reference",
      render: (transaction) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">
            {transaction.reference || "Reference unavailable"}
          </p>
          <p className="mt-1 text-xs text-secondary-text">
            {formatDate(transaction.date)}
          </p>
        </div>
      ),
    },
    {
      key: "transaction",
      header: "Transaction",
      render: (transaction) => (
        <div className="min-w-0">
          <p>{transactionLabel(transaction.type)}</p>
          <p className="mt-1 wrap-break-word text-xs text-secondary-text">
            {transaction.description || "Description unavailable"}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (transaction) => {
        const view = views.get(transaction.id);
        if (!view) return <span className="text-secondary-text">—</span>;
        return (
          <div className="min-w-0">
            <TransactionStatusBadge status={view.status} />
            {view.openQuery && (
              <p className="mt-1 text-xs font-medium text-warning-muted">
                Under query · {view.openQuery.id}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "debit",
      header: "Debit",
      cellClassName: "tabular-nums",
      render: (transaction) =>
        formatCurrency(transaction.debit, selectedCurrency),
    },
    {
      key: "credit",
      header: "Credit",
      cellClassName: "tabular-nums",
      render: (transaction) =>
        formatCurrency(transaction.credit, selectedCurrency),
    },
    {
      key: "running-payable",
      header: "Running payable",
      cellClassName: "tabular-nums font-semibold",
      render: (transaction) =>
        formatCurrency(transaction.runningPayable, selectedCurrency),
    },
  ];

  const canExport =
    state.status === "success" && !!selectedCompany && !hasInvalidDateRange;

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Account statement · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Account statement"
        description="Your transactions with ARB, in one clear view. Open any entry to see its status."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              disabled={!canExport}
              onClick={() =>
                result &&
                downloadStatementCsv(result, selectedCurrency, fromDate, toDate)
              }
            >
              <DownloadIcon className="size-4" />
              Download statement
            </Button>
            {canExport ? (
              <ButtonLink to={reconcilePath} viewTransition>
                <PlusIcon className="size-4" />
                Reconcile balance
              </ButtonLink>
            ) : (
              <Button disabled>
                <PlusIcon className="size-4" />
                Reconcile balance
              </Button>
            )}
          </div>
        }
      />

      {actionable.length > 0 && (
        <ActionBanner
          tone="warning"
          icon={AlertIcon}
          title={`${actionable.length} reconciliation${actionable.length === 1 ? " needs" : "s need"} your reply.`}
          description="ARB finance asked a question or proposed an adjustment. Reply before the deadline to keep your terms."
          action={{
            label: "Open",
            onClick: () =>
              navigate(getReconciliationDetailsPath(actionable[0].id), {
                viewTransition: true,
              }),
          }}
        />
      )}

      {state.status === "loading" && <AccountStatementSkeleton />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && result && (
        <>
          <StatementFilters
            companies={companies}
            selectedCompanyId={selectedCompany?.id ?? ""}
            onCompanyChange={(value) =>
              setParam("company", value, data?.defaultCompanyId ?? "")
            }
            fromDate={fromDate}
            toDate={toDate}
            onFromDateChange={(value) => setParam("from", value, defaults.from)}
            onToDateChange={(value) => setParam("to", value, defaults.to)}
            currencies={currencies}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={(value) =>
              setParam("currency", value, data?.defaultCurrency ?? "")
            }
          />

          <InvalidDateTransactionsNotice count={result.invalidDateCount} />

          <StatementBalanceSummary
            openingBalance={result.openingBalance}
            periodCredits={result.credits}
            periodDebits={result.debits}
            closingBalance={result.closingBalance}
            currency={selectedCurrency}
            hasInvalidDateRange={hasInvalidDateRange}
          />

          <TransactionHistoryPanel
            rows={result.rows}
            columns={columns}
            latestTransactionDate={result.latestDate}
            hasInvalidDateRange={hasInvalidDateRange}
            hasCompany={Boolean(selectedCompany)}
            closingBalance={result.closingBalance}
            currency={selectedCurrency}
            getRowLink={(row) => getAccountTransactionPath(row.id)}
            onResetPeriod={() =>
              setParams(
                (current) => {
                  const next = new URLSearchParams(current);
                  next.delete("from");
                  next.delete("to");
                  return next;
                },
                { replace: true },
              )
            }
            renderAction={(row) => (
              <IconButton
                icon={<ChevronRightIcon className="size-5" />}
                onClick={() =>
                  navigate(getAccountTransactionPath(row.id), {
                    viewTransition: true,
                  })
                }
                aria-label={`Open ${row.reference || "transaction"}`}
              />
            )}
          />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <ReconciliationsPanel
              records={companyRecons}
              createPath={reconcilePath}
            />
            <div className="space-y-6">
              <LatestPaymentCard
                view={latestPayment}
                companyId={selectedCompany?.id}
              />
              <PageNotice icon={ClockIcon}>
                Credits increase what ARB owes you. Debits reduce it. This view
                contains sample transactions only.
              </PageNotice>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AccountStatement;
