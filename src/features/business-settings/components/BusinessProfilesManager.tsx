import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  PlusIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { APP_ROUTES } from "@/constants/routes";
import type { SupplierAccount } from "@/features/auth/types";
import type {
  BusinessProfile,
  NewBusinessLocationState,
} from "@/features/business-settings/types";
import { isSameBusiness } from "@/features/business-settings/utils";
import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/format.utils";
import { useState, type FC } from "react";
import { Link } from "react-router-dom";

interface BusinessProfilesManagerProps {
  activeSupplier: SupplierAccount;
  profiles: BusinessProfile[];
  onSelect: (profile: BusinessProfile) => void;
}

const NEW_BUSINESS_STATE: NewBusinessLocationState = {
  from: "business-settings",
};

const BusinessProfilesManager: FC<BusinessProfilesManagerProps> = ({
  activeSupplier,
  profiles,
  onSelect,
}) => {
  const [announcement, setAnnouncement] = useState("");

  const handleSelect = (profile: BusinessProfile) => {
    onSelect(profile);
    setAnnouncement(`Switched to ${profile.name}.`);
  };

  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Your business profiles
            </h2>
            <Badge className="tabular-nums">{profiles.length}</Badge>
          </div>
          <p className="mt-1 text-sm text-secondary-text">
            Keep each legal business separate. Switching profiles changes the
            active supplier workspace.
          </p>
        </div>

        <ButtonLink
          to={APP_ROUTES.newBusinessProfile}
          state={NEW_BUSINESS_STATE}
          variant="secondary"
          className="group w-full shrink-0 sm:w-auto"
        >
          <PlusIcon className="size-4 transition-transform duration-200 group-hover:rotate-90" />
          Add business
        </ButtonLink>
      </div>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {profiles.map((profile) => {
          const selected = isSameBusiness(profile, activeSupplier);
          const isSaved = Boolean(profile.createdAt);
          const meta = [profile.country, isSaved ? profile.currency : ""]
            .filter(Boolean)
            .join(" · ");

          return (
            <li key={profile.id} className="min-w-0">
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                aria-label={
                  selected
                    ? `${profile.name}, current workspace`
                    : `Switch to ${profile.name}`
                }
                onClick={() => !selected && handleSelect(profile)}
                className={cn(
                  "group relative flex h-full min-h-32 w-full flex-col rounded-xl border p-4 text-left",
                  "transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  selected
                    ? "inverted cursor-default border-primary shadow-lg"
                    : "border-border bg-surface text-foreground hover:-translate-y-0.5 hover:border-muted-text hover:shadow-md active:translate-y-0",
                )}
              >
                <span className="flex w-full items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold",
                      selected
                        ? "border-foreground/25"
                        : "border-border bg-hover",
                    )}
                  >
                    {getInitials(profile.name)}
                  </span>
                  <Badge tone={profile.verified ? "success" : "warning"} dot>
                    {profile.verified ? "Verified" : "Under review"}
                  </Badge>
                </span>

                <span
                  className="mt-3 block w-full truncate font-semibold"
                  title={profile.name}
                >
                  {profile.name}
                </span>
                <span className="mt-0.5 block w-full truncate text-sm text-secondary-text">
                  {meta}
                </span>
                {profile.contactEmail && (
                  <span className="mt-0.5 block w-full truncate text-xs text-secondary-text">
                    {profile.contactEmail}
                  </span>
                )}

                <span className="mt-auto flex items-center gap-1.5 pt-3 text-xs font-medium">
                  {selected ? (
                    <>
                      <CheckCircleIcon aria-hidden="true" className="size-4" />
                      Current workspace
                    </>
                  ) : (
                    <span className="flex items-center gap-1.5 text-secondary-text transition-colors group-hover:text-foreground">
                      Switch to this business
                      <ArrowRightIcon
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}

        {profiles.length === 1 && (
          <li className="min-w-0">
            <Link
              to={APP_ROUTES.newBusinessProfile}
              state={NEW_BUSINESS_STATE}
              className="group flex h-full min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-4 text-center text-secondary-text transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <span className="flex size-10 items-center justify-center rounded-full border border-dashed border-current transition-transform duration-200 group-hover:scale-110">
                <PlusIcon aria-hidden="true" className="size-4" />
              </span>
              <span className="text-sm font-medium">
                Run another legal business?
              </span>
              <span className="text-xs">Add it as a separate profile</span>
            </Link>
          </li>
        )}
      </ul>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </Panel>
  );
};

export default BusinessProfilesManager;
