import { ChatIcon, TruckIcon } from "@/assets/icons/icons";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordActivityCard from "@/components/record/RecordActivityCard";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordNextSteps from "@/components/record/RecordNextSteps";
import RecordPage from "@/components/record/RecordPage";
import RecordProgress from "@/components/record/RecordProgress";
import RecordStateView from "@/components/record/RecordStateView";
import type { RecordError } from "@/components/record/types";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import { APP_ROUTES } from "@/constants/routes";
import { SHOW_PO_DEMO_CONTROLS } from "@/features/purchase-order/constants";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import { getPoPermissions } from "@/features/purchase-order/utils";
import ShipmentCustomsCard from "@/features/shipment/components/ShipmentCustomsCard";
import ShipmentDemoControls from "@/features/shipment/components/ShipmentDemoControls";
import ShipmentDocumentsCard from "@/features/shipment/components/ShipmentDocumentsCard";
import ShipmentPageHeader from "@/features/shipment/components/ShipmentPageHeader";
import ShipmentRouteCard from "@/features/shipment/components/ShipmentRouteCard";
import ShipmentStatusHero from "@/features/shipment/components/ShipmentStatusHero";
import {
  SHIPMENT_ACTOR_LABELS,
  SHIPMENT_LIMITS,
} from "@/features/shipment/constants";
import {
  getShipmentVersion,
  shipmentsService,
} from "@/features/shipment/shipments.service";
import type { BusyKey, ShipmentView } from "@/features/shipment/types";
import {
  getShipmentNextSteps,
  getShipmentPermissions,
  getShipmentProgress,
} from "@/features/shipment/utils";
import SupportRelatedTickets from "@/features/support/components/SupportRelatedTickets";
import { useShipmentDetails } from "@/hooks/useShipmentDetails";
import { useSupportNavigation } from "@/hooks/useSupportNavigation";
import { readNotice } from "@/utils/notice.utils";
import { useEffect, useMemo, useState, type FC } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const ShipmentDetails: FC = () => {
  const { shipmentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { raiseTicket } = useSupportNavigation();
  const { state, refresh, retry, apply } = useShipmentDetails(shipmentId);

  const [busy, setBusy] = useState<BusyKey>(null);
  const [error, setError] = useState<RecordError | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  const view = state.status === "success" ? state.record : null;
  const events = useMemo(
    () =>
      (view?.logistics.events ?? []).map((event) => ({
        ...event,
        description:
          [event.location, event.description].filter(Boolean).join(" · ") ||
          undefined,
      })),
    [view],
  );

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

  const record = state.record;
  const permissions = getShipmentPermissions(
    record,
    getPoPermissions(record.po),
  );
  const progress = getShipmentProgress(record);

  const run = async (
    key: Exclude<BusyKey, null>,
    action: () => Promise<ShipmentView>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      apply(await action());
      setNotice(success);
      setCancelOpen(false);
      setCancelReason("");
    } catch (caught) {
      const next = toPoError(caught);
      setError(next);
      if (next.stale) {
        setCancelOpen(false);
        refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  const reasonLength = cancelReason.trim().length;
  const reasonValid =
    reasonLength >= SHIPMENT_LIMITS.minReason &&
    reasonLength <= SHIPMENT_LIMITS.maxReason;

  return (
    <RecordPage>
      <title>{`${record.id} · Shipments · Supplier Portal`}</title>

      <ShipmentPageHeader
        view={record}
        eyebrow="Shipment"
        backTo={APP_ROUTES.shipments}
        backLabel="Back to shipments"
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              raiseTicket({
                category: "shipment",
                ref: record.id,
                subject: `Query about shipment ${record.id}`,
              })
            }
          >
            <ChatIcon className="size-4" />
            Ask a question
          </Button>
        }
      />

      <RecordFeedback notice={notice} error={error} onReload={refresh} />

      <ShipmentStatusHero
        view={record}
        permissions={permissions}
        busy={busy !== null}
        onCancel={() => {
          setError(null);
          setCancelOpen(true);
        }}
      />

      <RecordProgress
        steps={progress.steps}
        current={progress.current}
        failed={progress.failed}
        failedLabel={progress.label}
        ariaLabel={`${record.lane === "international" ? "International" : "Domestic"} shipment progress`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <ShipmentCustomsCard view={record} delay={1} />
          <ShipmentRouteCard view={record} delay={1} />
          <ShipmentDocumentsCard view={record} delay={2} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-32">
          {SHOW_PO_DEMO_CONTROLS && (
            <ShipmentDemoControls
              view={record}
              busyAction={busy && busy !== "cancel" ? busy : null}
              onAction={(action) =>
                run(
                  action,
                  () => shipmentsService.demoAction(record.id, action),
                  action === "receive"
                    ? "Goods received. The buyer's quality check starts on the purchase order."
                    : "Carrier / customs event simulated.",
                )
              }
            />
          )}
          <RecordNextSteps
            steps={getShipmentNextSteps(record, permissions)}
            delay={1}
          />
          <RecordActivityCard
            title="Tracking history"
            entries={events}
            actorLabels={SHIPMENT_ACTOR_LABELS}
            ariaLabel={`Tracking history for ${record.id}`}
            delay={2}
          />
          <SupportRelatedTickets
            reference={record.id}
            category="shipment"
            subject={`Query about shipment ${record.id}`}
            noun="shipment"
            delay={3}
          />
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title={`Cancel ${record.id}?`}
        description={`The ${record.shipment.quantity} ${record.po.unit} go back to ${record.po.id} so you can ship them again. The buyer is told straight away.`}
        confirmLabel="Cancel shipment"
        cancelLabel="Keep shipment"
        tone="danger"
        loading={busy === "cancel"}
        confirmDisabled={!reasonValid}
        onCancel={() => {
          if (busy) return;
          setCancelOpen(false);
          setCancelReason("");
        }}
        onConfirm={() =>
          run(
            "cancel",
            () =>
              shipmentsService.cancelShipment(
                record.id,
                cancelReason,
                getShipmentVersion(record),
              ),
            `Shipment cancelled. ${record.shipment.quantity} ${record.po.unit} are available to ship again.`,
          )
        }
      >
        <TextAreaField
          label="Reason for the buyer *"
          rows={3}
          maxLength={SHIPMENT_LIMITS.maxReason}
          showCount
          value={cancelReason}
          disabled={busy === "cancel"}
          placeholder="e.g. Truck didn't arrive; we'll rebook next week."
          onChange={(event) => setCancelReason(event.target.value)}
        />
      </ConfirmDialog>

      {state.refreshing && (
        <span className="sr-only" role="status">
          Refreshing…
        </span>
      )}
    </RecordPage>
  );
};

export default ShipmentDetails;
