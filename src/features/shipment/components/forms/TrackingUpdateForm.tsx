import { MapPinIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import SegmentedControl from "@/components/ui/SegmentedControl";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  SHIPMENT_LIMITS,
  STAGE_UPDATE_COPY,
} from "@/features/shipment/constants";
import {
  getShipmentVersion,
  shipmentsService,
} from "@/features/shipment/shipments.service";
import type {
  ShipmentActionFormProps,
  TrackingUpdateValues,
} from "@/features/shipment/types";
import { validateTrackingUpdate } from "@/features/shipment/utils";
import { type FC } from "react";

const TrackingUpdateForm: FC<ShipmentActionFormProps> = ({
  view,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const next = permissions.nextSupplierStage;
  const nextCopy = next ? STAGE_UPDATE_COPY[next] : undefined;
  const form = usePoActionForm<TrackingUpdateValues>(
    {
      stage: next ?? "location",
      location: "",
      note: "",
      trackingReference: "",
      shippingBillNumber: view.logistics.shippingBillNumber ?? "",
      billOfLading: view.logistics.billOfLading ?? "",
      vesselOrFlight: view.logistics.vesselOrFlight ?? "",
      containerNumber: view.logistics.containerNumber ?? "",
    },
    "update",
  );
  const { values, errors, update } = form;
  const air = view.shipment.transportMode === "air";

  const stageOptions: {
    value: TrackingUpdateValues["stage"];
    label: string;
    description: string;
  }[] = [
    ...(next && nextCopy
      ? [{ value: next, label: nextCopy.label, description: "Next milestone" }]
      : []),
    {
      value: "location",
      label: "Location update",
      description: "Where it is now",
    },
  ];

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Post update"
      submitIcon={<MapPinIcon className="size-4" />}
      footerNote="The buyer sees this on their side straight away."
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateTrackingUpdate(current, view),
          (current) =>
            shipmentsService.postUpdate(
              view.id,
              current,
              getShipmentVersion(view),
            ),
          () => {
            allowNavigation();
            onDone(
              values.stage === "location"
                ? "Location update posted."
                : `Marked as “${nextCopy?.label}”.`,
            );
          },
        )
      }
    >
      <RecordSectionCard
        title="What happened?"
        description={
          values.stage === "location"
            ? "Share where the goods are without changing the milestone."
            : nextCopy?.description
        }
      >
        <SegmentedControl
          label="Update type"
          hideLabel
          value={values.stage}
          options={stageOptions}
          onChange={(value) => update("stage", value)}
          disabled={form.busy}
        />
        {!next && (
          <p className="mt-3 text-sm text-secondary-text">
            The next milestone is reported by the buyer's side, so you can only
            post a location update now.
          </p>
        )}
      </RecordSectionCard>

      <RecordSectionCard title="Details" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div id="update-location" className="scroll-mt-36 sm:col-span-2">
            <TextField
              label="Current location *"
              placeholder="e.g. Kolhapur, Maharashtra"
              maxLength={SHIPMENT_LIMITS.maxLocation}
              value={values.location}
              error={errors.location}
              disabled={form.busy}
              onChange={(event) => update("location", event.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <AnimatedHeight open={values.stage === "export_cleared"}>
              <div id="update-shippingBillNumber" className="scroll-mt-36 pb-1">
                <TextField
                  label="Shipping bill number *"
                  maxLength={SHIPMENT_LIMITS.maxReference}
                  value={values.shippingBillNumber}
                  error={errors.shippingBillNumber}
                  disabled={form.busy || values.stage !== "export_cleared"}
                  onChange={(event) =>
                    update("shippingBillNumber", event.target.value)
                  }
                />
              </div>
            </AnimatedHeight>
            <AnimatedHeight open={values.stage === "departed"}>
              <div className="grid gap-4 pb-1 sm:grid-cols-2">
                <div id="update-billOfLading" className="scroll-mt-36">
                  <TextField
                    label={air ? "Air waybill (AWB) *" : "Bill of lading *"}
                    maxLength={SHIPMENT_LIMITS.maxReference}
                    value={values.billOfLading}
                    error={errors.billOfLading}
                    disabled={form.busy || values.stage !== "departed"}
                    onChange={(event) =>
                      update("billOfLading", event.target.value)
                    }
                  />
                </div>
                <div id="update-vesselOrFlight" className="scroll-mt-36">
                  <TextField
                    label={air ? "Flight *" : "Vessel / voyage *"}
                    placeholder={
                      air ? "e.g. CX 695" : "e.g. Maersk Elba · 446W"
                    }
                    maxLength={SHIPMENT_LIMITS.maxReference}
                    value={values.vesselOrFlight}
                    error={errors.vesselOrFlight}
                    disabled={form.busy || values.stage !== "departed"}
                    onChange={(event) =>
                      update("vesselOrFlight", event.target.value)
                    }
                  />
                </div>
                {!air && (
                  <div
                    id="update-containerNumber"
                    className="scroll-mt-36 sm:col-span-2"
                  >
                    <TextField
                      label="Container number"
                      placeholder="e.g. MSKU1234567"
                      maxLength={11}
                      value={values.containerNumber}
                      error={errors.containerNumber}
                      disabled={form.busy || values.stage !== "departed"}
                      onChange={(event) =>
                        update(
                          "containerNumber",
                          event.target.value.toUpperCase(),
                        )
                      }
                    />
                  </div>
                )}
              </div>
            </AnimatedHeight>
          </div>

          <div
            id="update-trackingReference"
            className="scroll-mt-36 sm:col-span-2"
          >
            <TextField
              label="New tracking number (optional)"
              hint={`Current: ${view.shipment.trackingReference || "none"}`}
              maxLength={SHIPMENT_LIMITS.maxReference}
              value={values.trackingReference}
              error={errors.trackingReference}
              disabled={form.busy}
              onChange={(event) =>
                update("trackingReference", event.target.value)
              }
            />
          </div>
          <RecordField
            id="update-note"
            error={errors.note}
            className="sm:col-span-2"
          >
            <TextAreaField
              label={values.stage === "location" ? "Note *" : "Note (optional)"}
              rows={2}
              maxLength={SHIPMENT_LIMITS.maxNote}
              showCount
              value={values.note}
              disabled={form.busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default TrackingUpdateForm;
