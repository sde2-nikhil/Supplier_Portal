import { BankIcon, PlusIcon, ShieldIcon } from "@/assets/icons/icons";
import PageNotice from "@/components/common/PageNotice";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordFeedback from "@/components/record/RecordFeedback";
import type { RecordError } from "@/components/record/types";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import OpenRequestNotice from "@/features/business-settings/components/requests/OpenRequestNotice";
import { BUSINESS_LIMITS } from "@/features/business-settings/requestConstants";
import {
  getCreateAvailability,
  isOpenRequest,
} from "@/features/business-settings/requestUtils";
import type {
  BankAccount,
  BusinessWorkspace,
} from "@/features/business-settings/types";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
} from "@/utils/routes";
import { useState, type FC } from "react";

interface BankAccountsSectionProps {
  workspace: BusinessWorkspace;
  /** Called with the updated workspace after switching the primary account. */
  onUpdated: (workspace: BusinessWorkspace, notice: string) => void;
  onReload: () => void;
}

const BankAccountsSection: FC<BankAccountsSectionProps> = ({
  workspace,
  onUpdated,
  onReload,
}) => {
  const [switchTo, setSwitchTo] = useState<BankAccount | null>(null);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState<RecordError | null>(null);

  // Primary first, then newest.
  const active = workspace.bankAccounts
    .filter((account) => account.status === "active")
    .sort(
      (a, b) =>
        Number(b.isPrimary) - Number(a.isPrimary) ||
        b.verifiedAt.localeCompare(a.verifiedAt),
    );
  const previous = workspace.bankAccounts.filter(
    (account) => account.status === "previous",
  );
  const openBankRequests = workspace.requests.filter(
    (request) => request.kind === "bank" && isOpenRequest(request),
  );
  const pendingAdds = openBankRequests.filter(
    (request) => request.kind === "bank" && request.data.action === "add",
  );
  const addAvailability = getCreateAvailability("bank", workspace);
  const primary = active.find((account) => account.isPrimary) ?? null;

  const confirmSwitch = async () => {
    if (!switchTo || switching) return;
    setSwitching(true);
    setError(null);
    try {
      const next = await businessRequestsService.setPrimaryAccount(
        switchTo.id,
        primary?.id ?? null,
      );
      onUpdated(
        next,
        `Payments now go to ${switchTo.bankName} ···· ${switchTo.accountLast4}. Payments already scheduled are not moved.`,
      );
      setSwitchTo(null);
    } catch (caught) {
      setError(toPoError(caught));
      setSwitchTo(null);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="space-y-6">
      <RecordFeedback notice={null} error={error} onReload={onReload} />

      {pendingAdds.length > 0 && (
        <div className="space-y-3">
          {pendingAdds.map((request) => (
            <OpenRequestNotice key={request.id} request={request} />
          ))}
        </div>
      )}

      <Panel className="p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                Payment bank accounts
              </h2>
              <Badge className="tabular-nums">
                {active.length} of {BUSINESS_LIMITS.maxBankAccounts}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-secondary-text">
              ARB pays into your primary account unless an invoice names another
              one. Add an account per currency if you need to.
            </p>
          </div>
          {addAvailability.allowed ? (
            <ButtonLink
              to={getBusinessRequestCreatePath("bank")}
              variant={active.length === 0 ? "primary" : "secondary"}
              viewTransition
              className="group shrink-0"
            >
              <PlusIcon className="size-4 transition-transform duration-200 group-hover:rotate-90" />
              {active.length === 0 ? "Add payment account" : "Add bank account"}
            </ButtonLink>
          ) : (
            <p className="max-w-xs text-xs text-secondary-text sm:text-right">
              {addAvailability.reason}
            </p>
          )}
        </div>

        {active.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-border p-5 text-sm text-secondary-text">
            No payment account on file. ARB can't pay invoices until you add one
            and ARB finance verifies it.
          </p>
        ) : (
          <ul className="mt-6 grid gap-3">
            {active.map((account, index) => {
              const pending = openBankRequests.find(
                (request) =>
                  request.kind === "bank" &&
                  request.data.accountId === account.id,
              );
              return (
                <li
                  key={account.id}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className={cn(
                    "animate-fade-up grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-xl border p-4 transition-[border-color,box-shadow] duration-200 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:p-5",
                    pending
                      ? "border-info-border"
                      : account.isPrimary
                        ? "border-primary"
                        : "border-border hover:shadow-sm",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary inverted"
                  >
                    <BankIcon className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">
                        {account.bankName} · •••• {account.accountLast4}
                      </p>
                      {account.isPrimary ? (
                        <Badge dot tone="success">
                          Primary · receiving payments
                        </Badge>
                      ) : (
                        <Badge>Active</Badge>
                      )}
                    </div>
                    <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                      Beneficiary: {account.beneficiaryName}
                    </p>
                    <p className="mt-1 text-sm text-secondary-text">
                      {account.currency} account · verified{" "}
                      {formatDate(account.verifiedAt)}
                    </p>
                  </div>
                  <div className="col-start-2 flex flex-wrap gap-2 sm:col-start-3 sm:row-start-1 sm:justify-end">
                    {!account.isPrimary && (
                      <Button
                        variant="secondary"
                        disabled={Boolean(pending) || switching}
                        title={
                          pending
                            ? "This account is being replaced, so it can't become primary yet."
                            : undefined
                        }
                        onClick={() => {
                          setError(null);
                          setSwitchTo(account);
                        }}
                      >
                        Make primary
                      </Button>
                    )}
                    {pending ? (
                      <ButtonLink
                        to={getBusinessRequestPath(pending.id)}
                        variant="secondary"
                        viewTransition
                      >
                        Change in review · {pending.id}
                      </ButtonLink>
                    ) : (
                      <ButtonLink
                        to={getBusinessRequestCreatePath("bank", account.id)}
                        variant="secondary"
                        viewTransition
                      >
                        Replace account
                      </ButtonLink>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <PageNotice icon={ShieldIcon} className="mt-6">
          New and replacement accounts take effect only after independent
          verification and ARB finance approval. Payments already scheduled stay
          with the account they were scheduled to.
        </PageNotice>
      </Panel>

      {previous.length > 0 && (
        <Panel className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground">Previous accounts</h2>
          <p className="mt-1 text-sm text-secondary-text">
            Kept for your records. ARB no longer pays into these.
          </p>
          <ul className="mt-4 divide-y divide-border">
            {previous.map((account) => (
              <li
                key={account.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span className="text-foreground">
                  {account.bankName} · •••• {account.accountLast4}
                </span>
                <span className="text-secondary-text">
                  {account.currency} · verified {formatDate(account.verifiedAt)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <ConfirmDialog
        open={switchTo !== null}
        title={
          switchTo
            ? `Switch payments to ${switchTo.bankName} ···· ${switchTo.accountLast4}?`
            : ""
        }
        description={
          switchTo
            ? [
                `New invoices will be paid into this ${switchTo.currency} account.`,
                primary
                  ? `Payments already scheduled stay with ${primary.bankName} ···· ${primary.accountLast4}, which stays active.`
                  : "",
                primary && primary.currency !== switchTo.currency
                  ? `Heads up: your current primary account is in ${primary.currency}.`
                  : "",
              ]
                .filter(Boolean)
                .join(" ")
            : undefined
        }
        confirmLabel="Make primary"
        cancelLabel="Keep current"
        loading={switching}
        onCancel={() => {
          if (!switching) setSwitchTo(null);
        }}
        onConfirm={() => void confirmSwitch()}
      />
    </div>
  );
};

export default BankAccountsSection;
