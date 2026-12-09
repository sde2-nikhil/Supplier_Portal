import { ReceiptIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { APP_ROUTES } from "@/constants/routes";
import ResubmitInvoiceForm from "@/features/invoice/components/forms/ResubmitInvoiceForm";
import InvoicePageHeader from "@/features/invoice/components/InvoicePageHeader";
import { INVOICE_ACTION_TITLES } from "@/features/invoice/constants";
import { invoicesService } from "@/features/invoice/invoices.service";
import type { InvoiceActionKey } from "@/features/invoice/types";
import { getInvoicePermissions } from "@/features/invoice/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useInvoiceDetails } from "@/hooks/useInvoiceDetails";
import { getInvoiceDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

const isInvoiceActionKey = (
  value: string | undefined,
): value is InvoiceActionKey =>
  !!value && Object.hasOwn(INVOICE_ACTION_TITLES, value);

const InvoiceAction: FC = () => {
  const { invoiceId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useInvoiceDetails(invoiceId);
  const used = useAsyncData(
    invoicesService.getUsedNumbers,
    "We couldn't check your invoice numbers.",
  );

  const detailsPath = invoiceId
    ? getInvoiceDetailsPath(invoiceId)
    : APP_ROUTES.invoices;

  if (!isInvoiceActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={ReceiptIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the invoice to see what you can do."
          action={{ label: "Open the invoice", to: detailsPath }}
        />
      </RecordPage>
    );
  }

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

  const view = state.record;
  const permissions = getInvoicePermissions(view);
  const title = INVOICE_ACTION_TITLES[action];
  const goBack = () => navigate(detailsPath, { viewTransition: true });
  const lockedReason = permissions.canResubmit
    ? null
    : (permissions.lockedReason ??
      (view.status === "under_review"
        ? "Finance is still reviewing this invoice. Withdraw it first if you need to change it."
        : "This invoice was approved, so it can't be re-issued. Raise a credit note with finance instead."));

  return (
    <RecordPage narrow>
      <title>{`${title} · ${view.invoice.number} · Supplier Portal`}</title>

      <InvoicePageHeader
        view={view}
        eyebrow={title}
        backTo={detailsPath}
        backLabel={`Back to ${view.invoice.number}`}
      />

      {lockedReason ? (
        <RecordLockedState
          title={`${title} is not available`}
          reason={lockedReason}
          backTo={detailsPath}
          backLabel={`Back to ${view.invoice.number}`}
        />
      ) : (
        <ResubmitInvoiceForm
          key={`${view.id}-${view.invoice.number}`}
          view={view}
          permissions={permissions}
          usedNumbers={
            used.state.status === "success" ? used.state.data : new Map()
          }
          onCancel={goBack}
          onReload={() => {
            refresh();
            used.retry();
          }}
          onDone={(notice) =>
            navigate(detailsPath, {
              replace: true,
              viewTransition: true,
              state: { notice },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default InvoiceAction;
