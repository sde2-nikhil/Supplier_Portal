import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { BagIcon } from "@/assets/icons/icons";
import { APP_ROUTES } from "@/constants/routes";
import AcceptOrderForm from "@/features/purchase-order/components/forms/AcceptOrderForm";
import ChangeRequestForm from "@/features/purchase-order/components/forms/ChangeRequestForm";
import DeclineOrderForm from "@/features/purchase-order/components/forms/DeclineOrderForm";
import PoPageHeader from "@/features/purchase-order/components/PoPageHeader";
import { PO_ACTION_TITLES } from "@/features/purchase-order/constants";
import type {
  PoActionFormProps,
  PoActionKey,
} from "@/features/purchase-order/types";
import {
  getActionAvailability,
  getNextPoDeadline,
  getPoPermissions,
  isPoActionKey,
} from "@/features/purchase-order/utils";
import { useNow } from "@/hooks/useNow";
import { usePurchaseOrderDetails } from "@/hooks/usePurchaseOrderDetails";
import {
  getInvoiceCreatePath,
  getPurchaseOrderDetailsPath,
  getShipmentCreatePath,
} from "@/utils/routes";
import { type FC } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

type PoFormKey = Exclude<PoActionKey, "shipment" | "invoice">;

type MovedKey = Exclude<PoActionKey, PoFormKey>;

const FORMS: Record<PoFormKey, FC<PoActionFormProps>> = {
  accept: AcceptOrderForm,
  decline: DeclineOrderForm,
  change: ChangeRequestForm,
};

const MOVED: Record<MovedKey, (poId: string) => string> = {
  shipment: getShipmentCreatePath,
  invoice: getInvoiceCreatePath,
};

const isMovedKey = (action: PoActionKey): action is MovedKey =>
  action === "shipment" || action === "invoice";

const PurchaseOrderAction: FC = () => {
  const { poId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = usePurchaseOrderDetails(poId);
  const po = state.status === "success" ? state.record : null;

  const now = useNow(30_000, po ? getNextPoDeadline(po) : null);

  const detailsPath = poId
    ? getPurchaseOrderDetailsPath(poId)
    : APP_ROUTES.purchaseOrders;

  if (!isPoActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={BagIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the order to see what you can do."
          action={{ label: "Open the order", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (isMovedKey(action)) {
    return <Navigate to={MOVED[action](poId ?? "")} replace />;
  }

  const formAction: PoFormKey = action;

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Purchase order"
        id={poId}
        icon={BagIcon}
        backTo={APP_ROUTES.purchaseOrders}
        backLabel="Back to purchase orders"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getPoPermissions(record, now);
  const availability = getActionAvailability(formAction, permissions);
  const title = PO_ACTION_TITLES[formAction];
  const Form = FORMS[formAction];

  const goBack = () => navigate(detailsPath, { viewTransition: true });

  return (
    <RecordPage narrow>
      <title>{`${title} · ${record.id} · Supplier Portal`}</title>

      <PoPageHeader
        po={record}
        permissions={permissions}
        now={now}
        eyebrow={title}
        backTo={detailsPath}
        backLabel={`Back to ${record.id}`}
      />

      {availability.allowed ? (
        <Form
          key={`${record.id}-${formAction}`}
          po={record}
          permissions={permissions}
          onCancel={goBack}
          onReload={refresh}
          onDone={(notice) =>
            navigate(detailsPath, {
              replace: true,
              viewTransition: true,
              state: { notice },
            })
          }
        />
      ) : (
        <RecordLockedState
          title={`${title} is not available`}
          reason={availability.reason}
          backTo={detailsPath}
          backLabel={`Back to ${record.id}`}
        />
      )}
    </RecordPage>
  );
};

export default PurchaseOrderAction;
