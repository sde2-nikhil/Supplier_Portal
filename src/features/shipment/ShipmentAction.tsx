import { TruckIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { APP_ROUTES } from "@/constants/routes";
import { getPoPermissions } from "@/features/purchase-order/utils";
import CustomsResponseForm from "@/features/shipment/components/forms/CustomsResponseForm";
import ReportDelayForm from "@/features/shipment/components/forms/ReportDelayForm";
import TrackingUpdateForm from "@/features/shipment/components/forms/TrackingUpdateForm";
import ShipmentPageHeader from "@/features/shipment/components/ShipmentPageHeader";
import { SHIPMENT_ACTION_TITLES } from "@/features/shipment/constants";
import type {
  ShipmentActionFormProps,
  ShipmentActionKey,
} from "@/features/shipment/types";
import {
  getShipmentActionAvailability,
  getShipmentPermissions,
  isShipmentActionKey,
} from "@/features/shipment/utils";
import { useShipmentDetails } from "@/hooks/useShipmentDetails";
import { getShipmentDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

export const FORMS: Record<ShipmentActionKey, FC<ShipmentActionFormProps>> = {
  update: TrackingUpdateForm,
  delay: ReportDelayForm,
  customs: CustomsResponseForm,
};

const ShipmentAction: FC = () => {
  const { shipmentId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useShipmentDetails(shipmentId);

  const detailsPath = shipmentId
    ? getShipmentDetailsPath(shipmentId)
    : APP_ROUTES.shipments;

  if (!isShipmentActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={TruckIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the shipment to see what you can do."
          action={{ label: "Open the shipment", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Shipment"
        id={shipmentId}
        icon={TruckIcon}
        backTo={APP_ROUTES.shipments}
        backLabel="Back to shipments"
        onRetry={retry}
      />
    );
  }

  const view = state.record;
  const permissions = getShipmentPermissions(view, getPoPermissions(view.po));
  const availability = getShipmentActionAvailability(action, view, permissions);
  const title = SHIPMENT_ACTION_TITLES[action];
  const Form = FORMS[action];
  const goBack = () => navigate(detailsPath, { viewTransition: true });

  return (
    <RecordPage narrow>
      <title>{`${title} · ${view.id} · Supplier Portal`}</title>

      <ShipmentPageHeader
        view={view}
        eyebrow={title}
        backTo={detailsPath}
        backLabel={`Back to ${view.id}`}
      />

      {availability.allowed ? (
        <Form
          key={`${view.id}-${action}`}
          view={view}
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
          backLabel={`Back to ${view.id}`}
        />
      )}
    </RecordPage>
  );
};

export default ShipmentAction;
