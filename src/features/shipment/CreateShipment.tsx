import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import Alert from "@/components/ui/Alert";
import { APP_ROUTES } from "@/constants/routes";
import { getActionAvailability } from "@/features/purchase-order/utils";
import CreateShipmentForm from "@/features/shipment/components/forms/CreateShipmentForm";
import { shipmentsService } from "@/features/shipment/shipments.service";
import { countryNameFromIso } from "@/features/shipment/utils";
import {
  BUYER_COUNTRY_ISO,
  ERROR_MESSAGE,
} from "@/features/shipment/constants";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/hooks/useAuth";
import {
  getPurchaseOrderDetailsPath,
  getShipmentDetailsPath,
} from "@/utils/routes";
import { useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TruckIcon } from "@/assets/icons/icons";

const CreateShipment: FC = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const presetPoId = params.get("po") ?? "";
  const { state, retry } = useAsyncData(
    shipmentsService.getOrderOptions,
    ERROR_MESSAGE,
  );
  const [poId, setPoId] = useState(presetPoId);

  const backTo = presetPoId
    ? getPurchaseOrderDetailsPath(presetPoId)
    : APP_ROUTES.shipments;
  const backLabel = presetPoId ? `Back to ${presetPoId}` : "Back to shipments";

  const header = (
    <RecordPageHeader
      eyebrow="Fulfilment"
      title="Create shipment"
      reference={poId || "New shipment"}
      meta={<span>Advance shipment notice to the buyer</span>}
      backTo={backTo}
      backLabel={backLabel}
    />
  );

  if (state.status !== "success") {
    return (
      <RecordPage narrow>
        <title>Create shipment · Supplier Portal</title>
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
  const eligible = options.filter(
    (option) => option.permissions.canCreateShipment,
  );
  const preset = options.find((option) => option.po.id === presetPoId);
  const presetBlocked =
    presetPoId && (!preset || !preset.permissions.canCreateShipment)
      ? preset
        ? getActionAvailability("shipment", preset.permissions).reason
        : `${presetPoId} isn't open for shipping. Only accepted orders in fulfilment can be shipped.`
      : null;
  const initialPoId = preset?.permissions.canCreateShipment
    ? presetPoId
    : eligible.length === 1
      ? eligible[0].po.id
      : "";

  return (
    <RecordPage narrow>
      <title>Create shipment · Supplier Portal</title>
      {header}

      {presetBlocked && (
        <Alert className="animate-fade-up">
          {presetBlocked}
          {eligible.length > 0 &&
            " You can still ship against another order below."}
        </Alert>
      )}

      {eligible.length === 0 ? (
        <EmptyState
          icon={TruckIcon}
          title="Nothing to ship right now"
          description="Shipments are created against accepted purchase orders that still have quantity to send and an open delivery window."
          action={{
            label: "Go to purchase orders",
            to: APP_ROUTES.purchaseOrders,
          }}
        />
      ) : (
        <CreateShipmentForm
          options={eligible}
          initialPoId={initialPoId}
          supplierCountry={
            session?.supplier.country || countryNameFromIso(BUYER_COUNTRY_ISO)
          }
          onOrderChange={setPoId}
          onReload={retry}
          onCancel={() => navigate(backTo, { viewTransition: true })}
          onCreated={(view) =>
            navigate(getShipmentDetailsPath(view.id), {
              replace: true,
              viewTransition: true,
              state: {
                notice: `Shipment ${view.id} booked. The buyer can now see it — post “${view.lane === "international" ? "Export cleared" : "Picked up"}” when it moves.`,
              },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default CreateShipment;
