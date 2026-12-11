import { MapPinIcon, PlusIcon } from "@/assets/icons/icons";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import Panel from "@/components/ui/Panel";
import OpenRequestNotice from "@/features/business-settings/components/requests/OpenRequestNotice";
import { ADDRESS_USAGE_LABELS } from "@/features/business-settings/requestConstants";
import {
  formatAddress,
  getCreateAvailability,
  isOpenRequest,
} from "@/features/business-settings/requestUtils";
import type { BusinessWorkspace } from "@/features/business-settings/types";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
} from "@/utils/routes";
import { type FC } from "react";

const USAGE_ORDER = ["registered", "dispatch", "billing", "returns"] as const;

const AddressesSection: FC<{ workspace: BusinessWorkspace }> = ({
  workspace,
}) => {
  const openAddressRequests = workspace.requests.filter(
    (request) => request.kind === "address" && isOpenRequest(request),
  );
  const pendingAdds = openAddressRequests.filter(
    (request) => request.kind === "address" && request.data.action === "add",
  );
  const addAvailability = getCreateAvailability("address", workspace);
  const addresses = [...workspace.addresses].sort(
    (a, b) => USAGE_ORDER.indexOf(a.usage) - USAGE_ORDER.indexOf(b.usage),
  );

  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">
            Your addresses
          </h2>
          <p className="mt-1 text-sm text-secondary-text">
            Changes go live after ARB checks them. Current addresses stay in use
            until then.
          </p>
        </div>
        {addAvailability.allowed ? (
          <ButtonLink
            to={getBusinessRequestCreatePath("address")}
            variant="secondary"
            viewTransition
            className="group shrink-0"
          >
            <PlusIcon className="size-4 transition-transform duration-200 group-hover:rotate-90" />
            Add address
          </ButtonLink>
        ) : (
          <p className="max-w-xs text-xs text-secondary-text sm:text-right">
            {addAvailability.reason}
          </p>
        )}
      </div>

      {pendingAdds.length > 0 && (
        <div className="mt-5 space-y-3">
          {pendingAdds.map((request) => (
            <OpenRequestNotice key={request.id} request={request} />
          ))}
        </div>
      )}

      <ul className="mt-5 grid gap-3 lg:grid-cols-2">
        {addresses.map((address, index) => {
          const pending = openAddressRequests.find(
            (request) =>
              request.kind === "address" &&
              request.data.addressId === address.id,
          );
          return (
            <li
              key={address.id}
              style={{ animationDelay: `${index * 60}ms` }}
              className={cn(
                "animate-fade-up flex min-w-0 flex-col gap-4 rounded-xl border p-4 transition-[border-color,box-shadow] duration-200 sm:p-5",
                pending
                  ? "border-info-border"
                  : "border-border hover:shadow-sm",
              )}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary inverted"
                >
                  <MapPinIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                      {address.label}
                    </h3>
                    <Badge
                      tone={
                        address.usage === "registered" ? "success" : "neutral"
                      }
                    >
                      {ADDRESS_USAGE_LABELS[address.usage]}
                    </Badge>
                  </div>
                  <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                    {formatAddress(address)}
                  </p>
                  <p className="mt-1 text-xs text-muted-text">
                    Updated {formatDate(address.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-2">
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
                    to={getBusinessRequestCreatePath("address", address.id)}
                    variant="secondary"
                    viewTransition
                  >
                    Request edit
                  </ButtonLink>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};

export default AddressesSection;
