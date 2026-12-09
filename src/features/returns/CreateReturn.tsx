import { ReturnIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import Alert from "@/components/ui/Alert";
import { APP_ROUTES } from "@/constants/routes";
import CreateReturnForm from "@/features/returns/components/forms/CreateReturnForm";
import { RETURN_ORDERS_ERROR } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatDate } from "@/utils/format.utils";
import {
  getPurchaseOrderDetailsPath,
  getReturnDetailsPath,
} from "@/utils/routes";
import { useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const CreateReturn: FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const presetPoId = params.get("po") ?? "";
  const { state, retry } = useAsyncData(
    returnsService.getCreateOptions,
    RETURN_ORDERS_ERROR,
  );
  const [poId, setPoId] = useState(presetPoId);

  const backTo = presetPoId
    ? getPurchaseOrderDetailsPath(presetPoId)
    : APP_ROUTES.returns;
  const backLabel = presetPoId ? `Back to ${presetPoId}` : "Back to returns";

  const header = (
    <RecordPageHeader
      eyebrow="Returns"
      title="Raise a return case"
      reference={poId || "New return case"}
      meta={<span>Quality rejection or delivery discrepancy</span>}
      backTo={backTo}
      backLabel={backLabel}
    />
  );

  if (state.status !== "success") {
    return (
      <RecordPage narrow>
        <title>Raise a return case · Supplier Portal</title>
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

  const options = state.data;
  const preset = options.find((option) => option.po.id === presetPoId);
  const presetBlocked = presetPoId
    ? !preset
      ? `${presetPoId} has no received goods, so nothing can be returned on it yet.`
      : preset.returnable === 0
        ? `Every received unit on ${presetPoId} is already under a return case.`
        : null
    : null;
  const eligible = options.filter((option) => option.returnable > 0);
  const initialPoId =
    preset && preset.returnable > 0
      ? presetPoId
      : eligible.length === 1
        ? eligible[0].po.id
        : "";

  return (
    <RecordPage narrow>
      <title>Raise a return case · Supplier Portal</title>
      {header}

      {presetBlocked && (
        <Alert className="animate-fade-up">
          {presetBlocked}
          {eligible.length > 0 && " You can pick another order below."}
        </Alert>
      )}

      {eligible.length === 0 ? (
        <EmptyState
          icon={ReturnIcon}
          title="No orders to return against"
          description="Return cases are raised on orders whose goods have been received and aren't already fully claimed."
          action={{
            label: "Go to purchase orders",
            to: APP_ROUTES.purchaseOrders,
          }}
        />
      ) : (
        <CreateReturnForm
          options={options}
          initialPoId={initialPoId}
          onOrderChange={setPoId}
          onReload={retry}
          onCancel={() => navigate(backTo, { viewTransition: true })}
          onCreated={(record) =>
            navigate(getReturnDetailsPath(record.id), {
              replace: true,
              viewTransition: true,
              state: {
                notice: `Return case ${record.id} raised. Choose how to settle by ${formatDate(record.respondBy)}.`,
              },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default CreateReturn;
