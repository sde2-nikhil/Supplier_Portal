import { TruckIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import CountrySelectField from "@/components/common/CountrySelectField";
import RecordFacts from "@/components/record/RecordFacts";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import {
  PO_DOCUMENT_RULES,
  PO_LIMITS,
  TRANSPORT_OPTIONS,
} from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { parseInteger } from "@/features/purchase-order/utils";
import ShipmentLane from "@/features/shipment/components/ShipmentLane";
import {
  BUYER_COUNTRY_ISO,
  INCOTERM_OPTIONS,
  SHIPMENT_LIMITS,
  TRANSIT_HINT_DAYS,
} from "@/features/shipment/constants";
import { shipmentsService } from "@/features/shipment/shipments.service";
import type {
  CreateShipmentValues,
  ShipmentLane as Lane,
  ShipmentOrderOption,
  ShipmentView,
  TransportMode,
} from "@/features/shipment/types";
import {
  countryIsoFromName,
  countryNameFromIso,
  getLane,
  needsEwayBill,
  validateCreateShipment,
} from "@/features/shipment/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime, isoDateFromToday } from "@/utils/deadline.utils";
import { downloadFile } from "@/utils/download.utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { useCallback, useEffect, useState, type FC } from "react";

interface CreateShipmentFormProps {
  options: readonly ShipmentOrderOption[];
  initialPoId: string;
  supplierCountry: string;
  onCreated: (view: ShipmentView) => void;
  onCancel: () => void;
  onReload: () => void;
  onOrderChange: (poId: string) => void;
}

const DEFAULT_MODE: Record<Lane, TransportMode> = {
  domestic: "road",
  international: "sea",
};

const laneOf = (country: string): Lane => {
  const iso = countryIsoFromName(country);
  return iso ? getLane(iso, BUYER_COUNTRY_ISO) : "domestic";
};

const CreateShipmentForm: FC<CreateShipmentFormProps> = ({
  options,
  initialPoId,
  supplierCountry,
  onCreated,
  onCancel,
  onReload,
  onOrderChange,
}) => {
  const today = getTodayIsoDate();
  const initialPo = options.find((option) => option.po.id === initialPoId)?.po;
  const initialLane = laneOf(supplierCountry);

  const form = usePoActionForm<CreateShipmentValues>(
    {
      purchaseOrderId: initialPo?.id ?? "",
      quantity: "",
      plannedDispatchDate: today,
      expectedArrivalDate: "",
      transportMode: DEFAULT_MODE[initialLane],
      carrier: "",
      trackingReference: "",
      packageCount: "1",
      note: "",
      documents: [],
      originCountry: supplierCountry,
      originLocation: "",
      destinationLocation: initialPo?.deliveryDestination ?? "",
      ewayBillNumber: "",
      vehicleNumber: "",
      incoterm: "FOB",
      portOfLoading: "",
      portOfDischarge: "",
      hsCode: "",
      tradeDocuments: [],
    },
    "shipment",
  );
  const { values, errors, update, onBusyChange } = form;

  const [uploads, setUploads] = useState({ docs: false, trade: false });
  const trackDocs = useCallback(
    (busy: boolean) => setUploads((current) => ({ ...current, docs: busy })),
    [],
  );
  const trackTrade = useCallback(
    (busy: boolean) => setUploads((current) => ({ ...current, trade: busy })),
    [],
  );
  useEffect(
    () => onBusyChange(uploads.docs || uploads.trade),
    [uploads, onBusyChange],
  );

  const selected = options.find(
    (option) => option.po.id === values.purchaseOrderId,
  );
  const po = selected?.po;
  const permissions = selected?.permissions;
  const remaining = permissions?.quantities.remaining ?? 0;
  const originIso = countryIsoFromName(values.originCountry);
  const lane = laneOf(values.originCountry);
  const intl = lane === "international";
  const quantity = parseInteger(values.quantity);
  const ewayRequired = po ? needsEwayBill(po, quantity) : false;
  const transitDays = TRANSIT_HINT_DAYS[lane][values.transportMode] ?? 7;
  const late =
    !!po &&
    values.expectedArrivalDate !== "" &&
    values.expectedArrivalDate > po.deliveryDate;

  const orderOptions = [
    { value: "", label: "Choose a purchase order" },
    ...options.map(({ po: order, permissions: p }) => ({
      value: order.id,
      label: `${order.id} · ${order.product} · ${formatQuantity(p.quantities.remaining, order.unit)} left`,
    })),
  ];

  const changeOrder = (poId: string) => {
    const next = options.find((option) => option.po.id === poId)?.po;
    const keepDestination =
      values.destinationLocation.trim() !== "" &&
      values.destinationLocation !== po?.deliveryDestination;
    update("purchaseOrderId", poId);
    if (next && !keepDestination)
      update("destinationLocation", next.deliveryDestination);
    onOrderChange(poId);
  };

  const changeOrigin = (country: string) => {
    const nextLane = laneOf(country);
    update("originCountry", country);
    if (nextLane !== lane && values.transportMode === DEFAULT_MODE[lane])
      update("transportMode", DEFAULT_MODE[nextLane]);
  };

  const suggestArrival = () => {
    const from = values.plannedDispatchDate || today;
    update(
      "expectedArrivalDate",
      isoDateFromToday(transitDays, new Date(`${from}T12:00:00`)),
    );
  };

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Book shipment"
      submitIcon={<TruckIcon className="size-4" />}
      footerNote={
        po
          ? `${formatQuantity(remaining, po.unit)} left to ship on ${po.id}`
          : "Choose a purchase order to start"
      }
      leaveTitle="Discard this shipment?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateCreateShipment(current, po, remaining),
          async (current) => {
            const view = await shipmentsService.createShipment(
              current,
              po!.status,
            );
            allowNavigation();
            onCreated(view);
          },
          () => undefined,
        )
      }
    >
      <RecordSectionCard
        title="Purchase order"
        description="Only accepted orders with quantity left to ship are listed."
      >
        <RecordField
          id="shipment-purchaseOrderId"
          error={errors.purchaseOrderId}
        >
          <FilterSelect
            value={values.purchaseOrderId}
            onChange={changeOrder}
            options={orderOptions}
            label="Purchase order"
            isIcon={false}
            disabled={form.busy}
          />
        </RecordField>

        <AnimatedHeight open={!!po}>
          {po && permissions && (
            <div key={po.id} className="animate-fade-up pt-4">
              <RecordFacts
                items={[
                  { label: "Buyer", value: po.buyer },
                  {
                    label: "Deliver by",
                    value: (
                      <span
                        className={
                          permissions.deliveryOverdue
                            ? "text-danger"
                            : undefined
                        }
                      >
                        {formatDate(po.deliveryDate)}
                        {permissions.deliveryOverdue && " · overdue"}
                      </span>
                    ),
                  },
                  {
                    label: "Ordered / received",
                    value: `${formatQuantity(po.quantity, po.unit)} / ${permissions.quantities.goodReceived}`,
                  },
                  {
                    label: "In transit",
                    value: formatQuantity(
                      permissions.quantities.inTransit,
                      po.unit,
                    ),
                  },
                ]}
              />
              {permissions.deliveryOverdue && (
                <Alert className="mt-4">
                  Delivery is overdue. Shipping closes on{" "}
                  {formatIstDateTime(permissions.shipWindowEnd)}.
                </Alert>
              )}
              {po.replacedQuantity > 0 && !po.inspection && (
                <Alert tone="info" className="mt-4">
                  This is a replacement shipment for goods rejected in quality
                  check.
                </Alert>
              )}
            </div>
          )}
        </AnimatedHeight>
      </RecordSectionCard>

      <RecordSectionCard
        title="Route"
        description="Where the goods leave from decides the paperwork."
        delay={1}
        actions={
          originIso && (
            <ShipmentLane
              key={lane}
              origin={originIso}
              destination={BUYER_COUNTRY_ISO}
              lane={lane}
              withNames={false}
              className="animate-fade-up"
            />
          )
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField id="shipment-originCountry">
            <CountrySelectField
              label="Ships from *"
              name="originCountry"
              value={values.originCountry}
              error={errors.originCountry}
              hint={
                values.originCountry === supplierCountry
                  ? "Your registered country"
                  : undefined
              }
              disabled={form.busy}
              onChange={changeOrigin}
            />
          </RecordField>
          <div id="shipment-originLocation" className="scroll-mt-36">
            <TextField
              label="Dispatch city or warehouse *"
              placeholder={
                intl ? "e.g. Bao'an, Shenzhen" : "e.g. Peenya, Bengaluru"
              }
              maxLength={SHIPMENT_LIMITS.maxLocation}
              value={values.originLocation}
              error={errors.originLocation}
              disabled={form.busy}
              onChange={(event) => update("originLocation", event.target.value)}
            />
          </div>
          <div
            id="shipment-destinationLocation"
            className="scroll-mt-36 sm:col-span-2"
          >
            <TextField
              label={`Deliver to (${countryNameFromIso(BUYER_COUNTRY_ISO)}) *`}
              maxLength={SHIPMENT_LIMITS.maxLocation}
              value={values.destinationLocation}
              error={errors.destinationLocation}
              hint="From the purchase order. Change it only if the buyer asked you to."
              disabled={form.busy}
              onChange={(event) =>
                update("destinationLocation", event.target.value)
              }
            />
          </div>
          <RecordField id="shipment-transportMode" label="Transport mode">
            <FilterSelect
              value={values.transportMode}
              onChange={(value) => update("transportMode", value)}
              options={TRANSPORT_OPTIONS}
              label="Transport mode"
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>
          <div id="shipment-carrier" className="scroll-mt-36">
            <TextField
              label={intl ? "Forwarder or shipping line *" : "Transporter *"}
              placeholder={
                intl
                  ? "e.g. Maersk, DHL Global Forwarding"
                  : "e.g. VRL Logistics"
              }
              maxLength={PO_LIMITS.maxCarrier}
              value={values.carrier}
              error={errors.carrier}
              disabled={form.busy}
              onChange={(event) => update("carrier", event.target.value)}
            />
          </div>
        </div>
      </RecordSectionCard>

      <RecordSectionCard
        title="What you're shipping"
        description={
          po
            ? `Up to ${formatQuantity(remaining, po.unit)}. Partial shipments are fine.`
            : undefined
        }
        delay={2}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div id="shipment-quantity" className="scroll-mt-36">
            <TextField
              label={`Quantity${po ? ` (${po.unit})` : ""} *`}
              inputMode="numeric"
              value={values.quantity}
              error={errors.quantity}
              disabled={form.busy || !po}
              onChange={(event) =>
                update("quantity", event.target.value.replace(/[^\d]/g, ""))
              }
              endAdornment={
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  disabled={form.busy || !po || remaining === 0}
                  onClick={() => update("quantity", String(remaining))}
                >
                  All
                </Button>
              }
            />
          </div>
          <div id="shipment-packageCount" className="scroll-mt-36">
            <TextField
              label="Packages *"
              inputMode="numeric"
              value={values.packageCount}
              error={errors.packageCount}
              disabled={form.busy}
              onChange={(event) =>
                update("packageCount", event.target.value.replace(/[^\d]/g, ""))
              }
            />
          </div>
          <RecordField
            id="shipment-plannedDispatchDate"
            error={errors.plannedDispatchDate}
          >
            <DatePicker
              label="Dispatch date *"
              value={values.plannedDispatchDate}
              minDate={today}
              onChange={(value) => update("plannedDispatchDate", value)}
            />
          </RecordField>
          <RecordField
            id="shipment-expectedArrivalDate"
            error={errors.expectedArrivalDate}
            hint={
              late
                ? `Arrives after the PO delivery date (${formatDate(po!.deliveryDate)}). The buyer will see it as late.`
                : `Typical ${intl ? "international" : "domestic"} ${values.transportMode} transit: about ${transitDays} days.`
            }
          >
            <DatePicker
              label="Expected arrival *"
              value={values.expectedArrivalDate}
              minDate={values.plannedDispatchDate || today}
              onChange={(value) => update("expectedArrivalDate", value)}
            />
            {!values.expectedArrivalDate && (
              <Button
                variant="ghost"
                className="mt-1 h-7 px-2 text-xs"
                disabled={form.busy}
                onClick={suggestArrival}
              >
                Use typical transit (+{transitDays} days)
              </Button>
            )}
          </RecordField>
        </div>
      </RecordSectionCard>

      <div key={lane} className="animate-fade-up">
        {intl ? (
          <RecordSectionCard
            title="Export & customs"
            description="Needed by the buyer's customs broker to clear the goods in India."
            delay={3}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <RecordField id="shipment-incoterm" label="Incoterm">
                <FilterSelect
                  value={values.incoterm}
                  onChange={(value) => update("incoterm", value)}
                  options={INCOTERM_OPTIONS}
                  label="Incoterm"
                  isIcon={false}
                  disabled={form.busy}
                />
              </RecordField>
              <div id="shipment-hsCode" className="scroll-mt-36">
                <TextField
                  label="HS code *"
                  placeholder="e.g. 850760"
                  inputMode="numeric"
                  maxLength={12}
                  value={values.hsCode}
                  error={errors.hsCode}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("hsCode", event.target.value.replace(/[^\d.]/g, ""))
                  }
                />
              </div>
              <div id="shipment-portOfLoading" className="scroll-mt-36">
                <TextField
                  label={`Port of loading${values.transportMode === "sea" || values.transportMode === "air" ? " *" : ""}`}
                  placeholder={
                    values.transportMode === "air"
                      ? "e.g. Shenzhen Bao'an (SZX)"
                      : "e.g. Yantian, Shenzhen"
                  }
                  maxLength={SHIPMENT_LIMITS.maxLocation}
                  value={values.portOfLoading}
                  error={errors.portOfLoading}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("portOfLoading", event.target.value)
                  }
                />
              </div>
              <div id="shipment-portOfDischarge" className="scroll-mt-36">
                <TextField
                  label={`Port of discharge${values.transportMode === "sea" || values.transportMode === "air" ? " *" : ""}`}
                  placeholder={
                    values.transportMode === "air"
                      ? "e.g. Mumbai CSIA (BOM)"
                      : "e.g. Nhava Sheva (JNPT)"
                  }
                  maxLength={SHIPMENT_LIMITS.maxLocation}
                  value={values.portOfDischarge}
                  error={errors.portOfDischarge}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("portOfDischarge", event.target.value)
                  }
                />
              </div>
              <div
                id="shipment-trackingReference"
                className="scroll-mt-36 sm:col-span-2"
              >
                <TextField
                  label="Booking or tracking number"
                  hint="You can add the B/L or AWB number later, when it departs."
                  maxLength={PO_LIMITS.maxTracking}
                  value={values.trackingReference}
                  error={errors.trackingReference}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("trackingReference", event.target.value)
                  }
                />
              </div>
            </div>
          </RecordSectionCard>
        ) : (
          <RecordSectionCard
            title="Road transport"
            description="GST rules for moving goods inside India."
            delay={3}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div id="shipment-ewayBillNumber" className="scroll-mt-36">
                <TextField
                  label={`E-way bill number${ewayRequired ? " *" : ""}`}
                  placeholder="12 digits"
                  inputMode="numeric"
                  maxLength={14}
                  value={values.ewayBillNumber}
                  error={errors.ewayBillNumber}
                  hint={
                    ewayRequired
                      ? "Required: consignment value is above ₹50,000."
                      : "Optional below ₹50,000."
                  }
                  disabled={form.busy}
                  onChange={(event) =>
                    update(
                      "ewayBillNumber",
                      event.target.value.replace(/[^\d\s]/g, ""),
                    )
                  }
                />
              </div>
              <div id="shipment-vehicleNumber" className="scroll-mt-36">
                <TextField
                  label="Vehicle number"
                  placeholder="e.g. MH 12 AB 1234"
                  maxLength={15}
                  value={values.vehicleNumber}
                  error={errors.vehicleNumber}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("vehicleNumber", event.target.value.toUpperCase())
                  }
                />
              </div>
              <div
                id="shipment-trackingReference"
                className="scroll-mt-36 sm:col-span-2"
              >
                <TextField
                  label="LR / docket number"
                  maxLength={PO_LIMITS.maxTracking}
                  value={values.trackingReference}
                  error={errors.trackingReference}
                  disabled={form.busy}
                  onChange={(event) =>
                    update("trackingReference", event.target.value)
                  }
                />
              </div>
            </div>
          </RecordSectionCard>
        )}
      </div>

      <RecordSectionCard title="Documents" delay={4}>
        <div className="space-y-5">
          <RecordField id="shipment-documents" error={errors.documents}>
            <AttachmentUploader
              label={
                intl ? "Packing list *" : "Delivery challan or packing list *"
              }
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={shipmentsService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={trackDocs}
              onDownload={(file) =>
                file.file ? downloadFile(file.file, file.name) : false
              }
            />
          </RecordField>
          <AnimatedHeight open={intl}>
            <RecordField
              id="shipment-tradeDocuments"
              error={errors.tradeDocuments}
            >
              <AttachmentUploader
                label="Commercial invoice & certificate of origin *"
                value={values.tradeDocuments}
                onChange={(files) => update("tradeDocuments", files)}
                upload={shipmentsService.uploadDocument}
                rules={PO_DOCUMENT_RULES}
                disabled={form.busy || !intl}
                onBusyChange={trackTrade}
                onDownload={(file) =>
                  file.file ? downloadFile(file.file, file.name) : false
                }
              />
            </RecordField>
          </AnimatedHeight>
          <RecordField id="shipment-note" error={errors.note}>
            <TextAreaField
              label="Note for the buyer (optional)"
              rows={2}
              maxLength={PO_LIMITS.maxNote}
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

export default CreateShipmentForm;
