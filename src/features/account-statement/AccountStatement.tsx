import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Button from "@/components/ui/Button";
import { ClockIcon, DownloadIcon } from "@/components/ui/icons";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import InvalidDateTransactionsNotice from "@/features/account-statement/components/InvalidDateTransactionsNotice";
import LatestPaymentCard from "@/features/account-statement/components/LatestPaymentCard";
import AccountStatementSkeleton from "@/features/account-statement/components/skeleton/AccountStatementSkeleton";
import StatementBalanceSummary from "@/features/account-statement/components/StatementBalanceSummary";
import StatementFilters from "@/features/account-statement/components/StatementFilters";
import TransactionHistoryPanel from "@/features/account-statement/components/TransactionHistoryPanel";
import type {
  AccountTransactionType,
  StatementRow,
} from "@/features/account-statement/types";
import {
  escapeCsvCell,
  isValidIsoDate,
  safeAmount,
} from "@/features/account-statement/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { useMemo, useState, type FC } from "react";

const ERROR_MESSAGE =
  "We couldn't load the account statement. Check your connection and try again.";

const DEFAULT_FROM_DATE = "2026-11-01";
const DEFAULT_TO_DATE = "2026-11-09";

const TRANSACTION_LABELS: Record<AccountTransactionType, string> = {
  purchase_invoice: "Purchase invoice",
  payment: "Payment",
  debit_note: "Debit note",
};

const AccountStatement: FC = () => {
  const { state, retry } = useAsyncData(
    accountStatementService.getStatement,
    ERROR_MESSAGE,
  );

  const { openSupportTicket } = useSupportTicketModal();

  const [companyId, setCompanyId] = useState("");
  const [currency, setCurrency] = useState("");
  const [fromDate, setFromDate] = useState(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState(DEFAULT_TO_DATE);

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

  const companyTransactions =
    data?.transactions.filter(
      (transaction) => transaction.companyId === selectedCompany?.id,
    ) ?? [];

  const invalidDateCount = companyTransactions.filter(
    (transaction) => !isValidIsoDate(transaction.date),
  ).length;

  const validTransactions = companyTransactions
    .filter((transaction) => isValidIsoDate(transaction.date))
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));

  const openingBalance =
    selectedCompany && !hasInvalidDateRange
      ? safeAmount(selectedCompany.openingBalance) +
        validTransactions
          .filter(
            (transaction) => fromDate && (transaction.date ?? "") < fromDate,
          )
          .reduce(
            (balance, transaction) =>
              balance +
              safeAmount(transaction.credit) -
              safeAmount(transaction.debit),
            0,
          )
      : null;

  const filteredTransactions = hasInvalidDateRange
    ? []
    : validTransactions.filter(
        (transaction) =>
          (!fromDate || (transaction.date ?? "") >= fromDate) &&
          (!toDate || (transaction.date ?? "") <= toDate),
      );

  let runningPayable = openingBalance ?? 0;

  const statementRows: StatementRow[] =
    openingBalance === null
      ? []
      : filteredTransactions.map((transaction) => {
          runningPayable +=
            safeAmount(transaction.credit) - safeAmount(transaction.debit);

          return { ...transaction, runningPayable };
        });

  const periodCredits = statementRows.reduce(
    (total, transaction) => total + safeAmount(transaction.credit),
    0,
  );
  const periodDebits = statementRows.reduce(
    (total, transaction) => total + safeAmount(transaction.debit),
    0,
  );
  const closingBalance = openingBalance === null ? null : runningPayable;

  const latestPayment = useMemo(
    () =>
      [...companyTransactions]
        .filter((transaction) => transaction.type === "payment")
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))[0],
    [companyTransactions],
  );

  const columns: readonly [
    ResponsiveColumn<StatementRow>,
    ...ResponsiveColumn<StatementRow>[],
  ] = [
    {
      key: "date-reference",
      header: "Date & reference",
      render: (transaction) => (
        <div className="min-w-0">
          <p>{formatDate(transaction.date)}</p>
          <p className="mt-1 text-xs text-secondary-text">
            {transaction.reference || "Reference unavailable"}
          </p>
        </div>
      ),
    },
    {
      key: "transaction",
      header: "Transaction",
      render: (transaction) => (
        <div className="min-w-0">
          <p>{TRANSACTION_LABELS[transaction.type] ?? "Other transaction"}</p>
          <p className="mt-1 wrap-break-word text-xs text-secondary-text">
            {transaction.description || "Description unavailable"}
          </p>
        </div>
      ),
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

  const downloadStatement = () => {
    if (
      hasInvalidDateRange ||
      openingBalance === null ||
      closingBalance === null
    ) {
      return;
    }

    const rows: (string | number | null)[][] = [
      [
        "Date",
        "Reference",
        "Transaction",
        "Details",
        "Debit",
        "Credit",
        "Running payable",
      ],
      ...statementRows.map((transaction) => [
        transaction.date,
        transaction.reference,
        TRANSACTION_LABELS[transaction.type] ?? "Other transaction",
        transaction.description,
        transaction.debit,
        transaction.credit,
        transaction.runningPayable,
      ]),
      [],
      ["Opening balance", openingBalance],
      ["Period credits", periodCredits],
      ["Period debits", periodDebits],
      ["Closing payable", closingBalance],
      ["Currency", selectedCurrency],
    ];

    const csv = rows
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\r\n");

    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");

    link.href = url;
    link.download = `account-statement-${fromDate || "start"}-${toDate || "end"}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Account statement · Supplier Portal</title>

      <PageHeader
        eyebrow="Finance"
        title="Account statement"
        description="Your transactions with ARB, in one clear view."
        actions={
          <Button
            variant="secondary"
            disabled={
              state.status !== "success" ||
              !selectedCompany ||
              hasInvalidDateRange
            }
            onClick={downloadStatement}
          >
            <DownloadIcon className="size-4" />
            Download statement
          </Button>
        }
      />

      {state.status === "loading" && <AccountStatementSkeleton />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <StatementFilters
            companies={companies}
            selectedCompanyId={selectedCompany?.id ?? ""}
            onCompanyChange={setCompanyId}
            fromDate={fromDate}
            toDate={toDate}
            onFromDateChange={setFromDate}
            onToDateChange={setToDate}
            currencies={currencies}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setCurrency}
          />

          <InvalidDateTransactionsNotice count={invalidDateCount} />

          <StatementBalanceSummary
            openingBalance={openingBalance}
            periodCredits={periodCredits}
            periodDebits={periodDebits}
            closingBalance={closingBalance}
            currency={selectedCurrency}
            hasInvalidDateRange={hasInvalidDateRange}
          />

          <TransactionHistoryPanel
            rows={statementRows}
            columns={columns}
            latestTransactionDate={
              validTransactions[validTransactions.length - 1]?.date ?? null
            }
            hasInvalidDateRange={hasInvalidDateRange}
            hasCompany={Boolean(selectedCompany)}
            closingBalance={closingBalance}
            currency={selectedCurrency}
          />

          <PageNotice icon={ClockIcon}>
            Credits increase what ARB owes you. Debits reduce it. This view
            contains sample transactions only.
          </PageNotice>

          <LatestPaymentCard
            payment={latestPayment}
            currency={selectedCurrency}
            onRaiseQuery={() =>
              openSupportTicket({
                eyebrow: "Supplier workspace",
                title: "Account reconciliation query",
                description:
                  "Ask ARB finance to review a statement or payment discrepancy.",
                initialSubject: "Account statement clarification",
                initialCategory: "account_statement",
              })
            }
          />
        </>
      )}
    </div>
  );
};

export default AccountStatement;
