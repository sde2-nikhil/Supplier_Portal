import { ReceiptIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import Alert from "@/components/ui/Alert";
import { APP_ROUTES } from "@/constants/routes";
import CreateInvoiceForm from "@/features/invoice/components/forms/CreateInvoiceForm";
import { invoicesService } from "@/features/invoice/invoices.service";
import { toInvoiceId } from "@/features/invoice/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatCurrency } from "@/utils/format.utils";
import {
  getInvoiceActionPath,
  getInvoiceDetailsPath,
  getPurchaseOrderDetailsPath,
} from "@/utils/routes";
import { sanitizeId } from "@/utils/sanitize.utils";
import { useState, type FC } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

const ERROR_MESSAGE =
  "We couldn't load your purchase orders. Check your connection and try again.";

const CreateInvoice: FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const presetPoId = sanitizeId(params.get("po"));
  const { state, retry } = useAsyncData(
    invoicesService.getCreateContext,
    ERROR_MESSAGE,
  );
  const [poId, setPoId] = useState(presetPoId);

  const backTo = presetPoId
    ? getPurchaseOrderDetailsPath(presetPoId)
    : APP_ROUTES.invoices;
  const backLabel = presetPoId ? `Back to ${presetPoId}` : "Back to invoices";

  const header = (
    <RecordPageHeader
      eyebrow="Finance"
      title="Submit invoice"
      reference={poId || "New invoice"}
      meta={<span>Bill the goods the buyer accepted</span>}
      backTo={backTo}
      backLabel={backLabel}
    />
  );

  if (state.status !== "success") {
    return (
      <RecordPage narrow>
        <title>Submit invoice · Supplier Portal</title>
        {state.status === "loading" ? (
          <RecordDetailsSkeleton label="Loading purchase orders" />
        ) : (
          <>
            {header}
            <ErrorState message={state.message} onRetry={retry} />
          </>
        )}
      </RecordPage>
    );
  }

  const { options, usedNumbers } = state.data;
  const preset = options.find((option) => option.po.id === presetPoId);

  if (
    preset?.po.invoice &&
    (preset.po.invoice.status === "rejected" ||
      preset.po.invoice.status === "withdrawn")
  ) {
    return (
      <Navigate
        to={getInvoiceActionPath(toInvoiceId(preset.po.id), "resubmit")}
        replace
      />
    );
  }

  const eligible = options.filter((option) => !option.po.invoice);
  const presetBlocked =
    presetPoId && !preset
      ? `${presetPoId} isn't waiting for an invoice. Orders become billable after the buyer's quality check, and each order takes one invoice.`
      : null;
  const initialPoId = preset
    ? presetPoId
    : eligible.length === 1
      ? eligible[0].po.id
      : "";

  return (
    <RecordPage narrow>
      <title>Submit invoice · Supplier Portal</title>
      {header}

      {presetBlocked && (
        <Alert className="animate-fade-up">
          {presetBlocked}
          {eligible.length > 0 && " You can still bill another order below."}
        </Alert>
      )}

      {eligible.length === 0 ? (
        <EmptyState
          icon={ReceiptIcon}
          title="Nothing to invoice right now"
          description="Orders appear here once the buyer has received the goods and finished the quality check."
          action={{ label: "Go to invoices", to: APP_ROUTES.invoices }}
        />
      ) : (
        <CreateInvoiceForm
          options={eligible}
          usedNumbers={usedNumbers}
          initialPoId={initialPoId}
          onOrderChange={setPoId}
          onReload={retry}
          onCancel={() => navigate(backTo, { viewTransition: true })}
          onCreated={(view) =>
            navigate(getInvoiceDetailsPath(view.id), {
              replace: true,
              viewTransition: true,
              state: {
                notice: `Invoice ${view.invoice.number} for ${formatCurrency(view.invoice.amount, view.po.currency)} submitted. Finance usually reviews within 2 working days.`,
              },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default CreateInvoice;
