import { ArrowRightIcon, BankIcon, ShieldIcon } from "@/assets/icons/icons";
import PageNotice from "@/components/common/PageNotice";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import OpenRequestNotice from "@/features/business-settings/components/requests/OpenRequestNotice";
import { isOpenRequest } from "@/features/business-settings/requestUtils";
import type { BusinessWorkspace } from "@/features/business-settings/types";
import { formatDate } from "@/utils/format.utils";
import { getBusinessRequestCreatePath } from "@/utils/routes";
import { type FC } from "react";

const BankAccountsSection: FC<{ workspace: BusinessWorkspace }> = ({
  workspace,
}) => {
  const active = workspace.bankAccounts.find(
    (account) => account.status === "active",
  );
  const previous = workspace.bankAccounts.filter(
    (account) => account.status === "previous",
  );
  const openRequest = workspace.requests.find(
    (request) => request.kind === "bank" && isOpenRequest(request),
  );

  return (
    <div className="space-y-6">
      {openRequest && <OpenRequestNotice request={openRequest} />}

      <Panel className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">
            Payment bank account
          </h2>
          <ShieldIcon
            aria-hidden="true"
            className="size-6 shrink-0 text-foreground"
          />
        </div>

        {active ? (
          <div className="mt-6 grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-5">
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary inverted"
            >
              <BankIcon className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">
                {active.bankName} · •••• {active.accountLast4}
              </p>
              <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                Beneficiary: {active.beneficiaryName}
              </p>
              <p className="mt-1 text-sm text-secondary-text">
                {active.currency} account · verified{" "}
                {formatDate(active.verifiedAt)}
              </p>
            </div>
            <Badge
              className="col-start-2 row-start-2 justify-self-start sm:col-start-3 sm:row-start-1"
              dot
              tone="success"
            >
              Receiving payments
            </Badge>
          </div>
        ) : (
          <p className="mt-6 text-sm text-secondary-text">
            No payment account on file. ARB can't pay invoices until you add
            one.
          </p>
        )}

        <PageNotice icon={ShieldIcon} className="mt-6">
          Changes take effect only after independent verification and ARB
          finance approval. Payments already scheduled stay with the current
          account.
        </PageNotice>

        {!openRequest && (
          <ButtonLink
            to={getBusinessRequestCreatePath("bank")}
            variant="secondary"
            viewTransition
            className="group mt-5"
          >
            {active ? "Request bank change" : "Add payment account"}
            <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </ButtonLink>
        )}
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
    </div>
  );
};

export default BankAccountsSection;
