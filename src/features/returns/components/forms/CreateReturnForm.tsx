import { AlertIcon, BuildingIcon, ReturnIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordFacts from "@/components/record/RecordFacts";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { parseInteger } from "@/features/purchase-order/utils";
import {
  RETURN_LIMITS,
  RETURN_REASON_HINTS,
  RETURN_REASON_OPTIONS,
} from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  CreateReturnValues,
  ReturnCase,
  ReturnOrderOption,
} from "@/features/returns/types";
import {
  getClaimValue,
  needsCapa,
  validateCreateReturn,
} from "@/features/returns/utils";
import { downloadFile } from "@/utils/download.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

interface CreateReturnFormProps {
  options: readonly ReturnOrderOption[];
  initialPoId: string;
  onOrderChange: (poId: string) => void;
  onCreated: (record: ReturnCase) => void;
  onCancel: () => void;
  onReload: () => void;
}

const CreateReturnForm: FC<CreateReturnFormProps> = ({
  options,
  initialPoId,
  onOrderChange,
  onCreated,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<CreateReturnValues>(
    {
      purchaseOrderId: initialPoId,
      raisedBy: "buyer",
      reason: "quality",
      quantity: "",
      description: "",
      evidence: [],
    },
    "create-return",
  );
  const { values, errors, update } = form;

  const option = options.find((item) => item.po.id === values.purchaseOrderId);
  const po = option?.po;
  const quantity = parseInteger(values.quantity);
  const preview =
    po && quantity !== null && quantity > 0 && quantity <= option.returnable
      ? getClaimValue(po, quantity)
      : null;

  const orderOptions = [
    { value: "", label: "Choose a purchase order" },
    ...options.map(({ po: order, returnable }) => ({
      value: order.id,
      label: `${order.id} · ${order.product} · ${formatQuantity(returnable, order.unit)} returnable`,
    })),
  ];

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Raise return case"
      submitIcon={<ReturnIcon className="size-4" />}
      footerNote={
        preview !== null && po
          ? `Claim value ${formatCurrency(preview, po.currency)} incl. tax`
          : "Choose an order and quantity to see the claim value"
      }
      leaveTitle="Discard this return case?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateCreateReturn(current, option),
          async (current) => {
            const created = await returnsService.createReturn(current);
            allowNavigation();
            onCreated(created);
          },
          () => undefined,
        )
      }
    >
      <RecordSectionCard
        title="Who found the problem?"
        description="ARB normally raises cases from their inspection. Log one here if they told you by phone or email, or if you spotted the issue first."
      >
        <RecordChoiceCards
          label="Reported by"
          hideLabel
          value={values.raisedBy}
          disabled={form.busy}
          onChange={(value) => update("raisedBy", value)}
          options={[
            {
              value: "buyer",
              label: "The buyer reported it",
              description: "Log it on their behalf. Evidence is required.",
              icon: BuildingIcon,
            },
            {
              value: "supplier",
              label: "I found it (self-report)",
              description:
                "Report it before inspection does. You can cancel it while it's open.",
              icon: AlertIcon,
            },
          ]}
        />
      </RecordSectionCard>

      <RecordSectionCard
        title="Purchase order"
        description="Only orders with received goods are listed."
        delay={1}
      >
        <RecordField
          id="create-return-purchaseOrderId"
          error={errors.purchaseOrderId}
        >
          <FilterSelect
            value={values.purchaseOrderId}
            onChange={(poId) => {
              update("purchaseOrderId", poId);
              update("quantity", "");
              onOrderChange(poId);
            }}
            options={orderOptions}
            label="Purchase order"
            isIcon={false}
            disabled={form.busy}
          />
        </RecordField>

        <AnimatedHeight open={!!option}>
          {option && po && (
            <div key={po.id} className="animate-fade-up space-y-4 pt-4">
              <RecordFacts
                className="sm:grid-cols-3"
                items={[
                  {
                    label: "Received",
                    value: formatQuantity(option.received, po.unit),
                  },
                  {
                    label: "Already in return cases",
                    value: formatQuantity(option.claimed, po.unit),
                  },
                  {
                    label: "Still returnable",
                    value: (
                      <span className="font-semibold">
                        {formatQuantity(option.returnable, po.unit)}
                      </span>
                    ),
                  },
                ]}
              />
              {option.returnable === 0 && (
                <RecordCallout tone="danger" title="Nothing left to return">
                  Every received unit on {po.id} is already under a return case.
                  Open the existing case instead.
                </RecordCallout>
              )}
            </div>
          )}
        </AnimatedHeight>
      </RecordSectionCard>

      <RecordSectionCard title="What's wrong?" delay={2}>
        <div className="grid gap-5 sm:grid-cols-2">
          <RecordField
            id="create-return-reason"
            hint={RETURN_REASON_HINTS[values.reason]}
          >
            <FilterSelect
              label="Reason *"
              value={values.reason}
              onChange={(value) => update("reason", value)}
              options={RETURN_REASON_OPTIONS}
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>

          <RecordField
            id="create-return-quantity"
            error={errors.quantity}
            hint={
              option
                ? `Up to ${formatQuantity(option.returnable, po!.unit)}`
                : undefined
            }
          >
            <TextField
              label={`Quantity affected${po ? ` (${po.unit})` : ""} *`}
              inputMode="numeric"
              value={values.quantity}
              disabled={form.busy || !option || option.returnable === 0}
              onChange={(event) =>
                update("quantity", event.target.value.replace(/[^\d]/g, ""))
              }
            />
          </RecordField>

          <RecordField
            id="create-return-description"
            error={errors.description}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Description *"
              rows={4}
              maxLength={RETURN_LIMITS.maxReason}
              showCount
              value={values.description}
              disabled={form.busy}
              placeholder="What was found, where, and how it was measured."
              onChange={(event) => update("description", event.target.value)}
            />
          </RecordField>

          <RecordField
            id="create-return-evidence"
            error={errors.evidence}
            className="sm:col-span-2"
          >
            <AttachmentUploader
              label={
                values.raisedBy === "buyer"
                  ? "Buyer's evidence *"
                  : "Evidence (optional)"
              }
              value={values.evidence}
              onChange={(files) => update("evidence", files)}
              upload={returnsService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={(file) =>
                file.file ? downloadFile(file.file, file.name) : false
              }
            />
          </RecordField>
        </div>

        {needsCapa(values.reason) && (
          <RecordCallout
            tone="info"
            title="Corrective action will be required"
            className="mt-5"
          >
            Once the case is settled you'll have {RETURN_LIMITS.capaDays} days
            to send root cause & corrective action to ARB quality.
          </RecordCallout>
        )}
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default CreateReturnForm;
