import { ReceiptIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordCallout from "@/components/record/RecordCallout";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import Alert from "@/components/ui/Alert";
import TextLink from "@/components/ui/TextLink";
import { APP_ROUTES } from "@/constants/routes";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import CreateReconciliationForm from "@/features/account-statement/components/forms/CreateReconciliationForm";
import { STATEMENT_ERROR } from "@/features/account-statement/constants";
import {
  buildReconPreset,
  formatPeriod,
} from "@/features/account-statement/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import {
  getAccountTransactionPath,
  getReconciliationDetailsPath,
} from "@/utils/routes";
import { sanitizeId } from "@/utils/sanitize.utils";
import { useMemo, useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const CreateReconciliation: FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const txn = sanitizeId(params.get("txn")) || null;
  const company = sanitizeId(params.get("company")) || null;
  const from = sanitizeId(params.get("from")) || null;
  const to = sanitizeId(params.get("to")) || null;
  const { state, retry } = useAsyncData(
    accountStatementService.getStatement,
    STATEMENT_ERROR,
  );
  const [companyId, setCompanyId] = useState<string | null>(null);

  const preset = useMemo(
    () =>
      state.status === "success"
        ? buildReconPreset(state.data, { txn, company, from, to })
        : null,
    [state, txn, company, from, to],
  );

  const backTo =
    preset?.transaction && txn
      ? getAccountTransactionPath(txn)
      : APP_ROUTES.accountStatement;
  const backLabel =
    preset?.transaction && txn
      ? `Back to ${preset.transaction.reference}`
      : "Back to account statement";

  const data = state.status === "success" ? state.data : undefined;
  const companyName =
    data?.companies.find(
      (item) => item.id === (companyId ?? preset?.initial.companyId),
    )?.name ?? "New reconciliation";

  const header = (
    <RecordPageHeader
      eyebrow="Account statement"
      title="Reconcile your balance"
      reference={companyName}
      meta={<span>Confirm or report a difference</span>}
      backTo={backTo}
      backLabel={backLabel}
    />
  );

  if (state.status !== "success" || !preset) {
    return (
      <RecordPage narrow>
        <title>Reconcile balance · Supplier Portal</title>
        {state.status === "error" ? (
          <>
            {header}
            <ErrorState message={state.message} onRetry={retry} />
          </>
        ) : (
          <RecordDetailsSkeleton label="Loading your statement" />
        )}
      </RecordPage>
    );
  }

  return (
    <RecordPage narrow>
      <title>Reconcile balance · Supplier Portal</title>
      {header}

      {preset.warnings.map((warning) => (
        <Alert key={warning} className="animate-fade-up">
          {warning}
        </Alert>
      ))}

      {preset.openQuery && preset.transaction && (
        <RecordCallout
          tone="warning"
          title={`${preset.transaction.reference} is already under query`}
        >
          It's part of{" "}
          <TextLink
            to={getReconciliationDetailsPath(preset.openQuery.id)}
            viewTransition
          >
            {preset.openQuery.id}
          </TextLink>
          . Follow it there — you can still report other differences below.
        </RecordCallout>
      )}

      {state.data.companies.length === 0 ? (
        <EmptyState
          icon={ReceiptIcon}
          title="No company accounts to reconcile"
          description="Your ARB company accounts will appear here once finance sets them up."
          action={{
            label: "Back to account statement",
            to: APP_ROUTES.accountStatement,
          }}
        />
      ) : (
        <CreateReconciliationForm
          data={state.data}
          initial={preset.initial}
          onCompanyChange={setCompanyId}
          onReload={retry}
          onCancel={() => navigate(backTo, { viewTransition: true })}
          onCreated={(record) =>
            navigate(getReconciliationDetailsPath(record.id), {
              replace: true,
              viewTransition: true,
              state: {
                notice:
                  record.status === "confirmed"
                    ? `Balance confirmed for ${formatPeriod(record.periodFrom, record.periodTo)}. Download the confirmation for your records.`
                    : `Sent to ARB finance as ${record.id}. You'll be notified when they reply.`,
              },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default CreateReconciliation;
