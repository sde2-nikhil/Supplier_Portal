import PageNotice from "@/components/common/PageNotice";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import FilterSelect from "@/components/ui/FilterSelect";
import { ClockIcon, SendIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import {
  DECLINE_CATEGORY_OPTIONS,
  PO_LIMITS,
} from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoActionFormProps,
  PoDeclineValues,
} from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { validateDecline } from "@/features/purchase-order/utils";
import { getPurchaseOrderActionPath } from "@/utils/routes";
import TextLink from "@/components/ui/TextLink";
import { type FC } from "react";

const DeclineOrderForm: FC<PoActionFormProps> = ({
  po,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<PoDeclineValues>(
    { category: "capacity", reason: "" },
    "decline",
  );
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Decline order"
      submitIcon={<SendIcon className="size-4" />}
      leaveTitle="Discard this response?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateDecline,
          (current) =>
            purchaseOrdersService.declineOrder(po.id, current, po.status),
          () => {
            allowNavigation();
            onDone(`${po.id} declined. The buyer has been notified.`);
          },
        )
      }
    >
      <RecordSectionCard
        title="Why are you declining?"
        description="The buyer sees this. A clear reason helps future orders."
      >
        <div className="space-y-4">
          <RecordField id="decline-category" label="Reason category">
            <FilterSelect
              value={values.category}
              onChange={(value) => update("category", value)}
              options={DECLINE_CATEGORY_OPTIONS}
              label="Reason category"
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>
          <RecordField id="decline-reason" error={errors.reason}>
            <TextAreaField
              label="Details *"
              rows={4}
              maxLength={PO_LIMITS.maxReason}
              showCount
              placeholder="e.g. Our line is booked until next month."
              value={values.reason}
              disabled={form.busy}
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <PageNotice icon={ClockIcon}>
        Declining can't be undone.
        {permissions.canRequestChange && (
          <>
            {" "}
            If only the date, quantity or price is the problem,{" "}
            <TextLink
              to={getPurchaseOrderActionPath(po.id, "change")}
              viewTransition
            >
              request a change
            </TextLink>{" "}
            instead.
          </>
        )}
      </PageNotice>
    </RecordFormShell>
  );
};

export default DeclineOrderForm;
