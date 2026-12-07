import PageNotice from "@/components/common/PageNotice";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import { ClockIcon, SendIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import {
  CHANGE_FIELD_OPTIONS,
  PO_LIMITS,
} from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoActionFormProps,
  PoChangeValues,
} from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  formatChangeValue,
  getChangeCurrentValue,
  validateChange,
} from "@/features/purchase-order/utils";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { isoDateFromToday } from "@/utils/deadline.utils";
import { type FC } from "react";

const ChangeRequestForm: FC<PoActionFormProps> = ({
  po,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const allowed = permissions.changeFields;
  const extensionOnly = allowed.length === 1 && allowed[0] === "deliveryDate";
  const form = usePoActionForm<PoChangeValues>(
    { field: allowed[0] ?? "deliveryDate", proposedValue: "", reason: "" },
    "change",
  );
  const { values, errors, update } = form;
  const options = CHANGE_FIELD_OPTIONS.filter((option) =>
    allowed.includes(option.value),
  );
  const current = getChangeCurrentValue(po, values.field);

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={extensionOnly ? "Request extension" : "Send request"}
      submitIcon={<SendIcon className="size-4" />}
      leaveTitle="Discard this request?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (next) => validateChange(next, po, allowed),
          (next) => purchaseOrdersService.requestChange(po.id, next, po.status),
          () => {
            allowNavigation();
            onDone("Request sent. The buyer will review it.");
          },
        )
      }
    >
      <RecordSectionCard
        title={extensionOnly ? "Delivery date extension" : "Proposed change"}
        description={
          extensionOnly
            ? "During fulfilment only the delivery date can change."
            : "Before acceptance you can propose one change at a time."
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {!extensionOnly && (
            <RecordField
              id="change-field"
              label="What should change?"
              error={errors.field}
            >
              <FilterSelect
                value={values.field}
                onChange={(value) => {
                  update("field", value);
                  update("proposedValue", "");
                }}
                options={options}
                label="What should change?"
                isIcon={false}
                disabled={form.busy}
              />
            </RecordField>
          )}

          <div className="rounded-xl border border-border bg-hover/50 px-4 py-3 text-sm">
            <p className="text-secondary-text">Current</p>
            <p className="mt-1 font-medium text-foreground">
              {formatChangeValue(po, values.field, current)}
            </p>
          </div>

          <RecordField
            id="change-proposedValue"
            error={errors.proposedValue}
            className={extensionOnly ? undefined : "sm:col-span-2"}
          >
            {values.field === "deliveryDate" ? (
              <DatePicker
                label="Proposed delivery date *"
                value={values.proposedValue}
                minDate={isoDateFromToday(1)}
                onChange={(value) => update("proposedValue", value)}
              />
            ) : (
              <TextField
                label={
                  values.field === "quantity"
                    ? `Proposed quantity (${po.unit}) *`
                    : values.field === "price"
                      ? `Proposed unit price (${po.currency}) *`
                      : "Proposed terms *"
                }
                inputMode={
                  values.field === "quantity"
                    ? "numeric"
                    : values.field === "price"
                      ? "decimal"
                      : undefined
                }
                startAdornment={
                  values.field === "price" ? (
                    <span className="text-secondary-text">
                      {getCurrencySymbol(po.currency)}
                    </span>
                  ) : undefined
                }
                maxLength={values.field === "other" ? 200 : 14}
                value={values.proposedValue}
                disabled={form.busy}
                onChange={(event) =>
                  update(
                    "proposedValue",
                    values.field === "quantity"
                      ? event.target.value.replace(/[^\d]/g, "")
                      : values.field === "price"
                        ? event.target.value.replace(/[^\d.]/g, "")
                        : event.target.value,
                  )
                }
              />
            )}
          </RecordField>

          <RecordField
            id="change-reason"
            error={errors.reason}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Reason *"
              rows={4}
              maxLength={PO_LIMITS.maxReason}
              showCount
              placeholder="Explain why you need this change."
              value={values.reason}
              disabled={form.busy}
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <PageNotice icon={ClockIcon}>
        {extensionOnly
          ? "Shipping stays locked until the buyer approves a new date."
          : "Accept and decline are paused until the buyer replies. If approved, an amended PO (new revision) is released for you to accept."}
      </PageNotice>
    </RecordFormShell>
  );
};

export default ChangeRequestForm;
