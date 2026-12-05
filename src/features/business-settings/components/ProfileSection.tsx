import AvatarUploadField from "@/components/common/AvatarUploadField";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CalendarIcon,
  GlobeIcon,
  WalletIcon,
} from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import ProfileField from "@/features/business-settings/components/ProfileField";
import type {
  ProfileCompleteness,
  ProfileFieldGroup,
} from "@/features/business-settings/types";
import { useStoredImage } from "@/hooks/useStoredImage";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface ProfileSectionProps {
  logoKey: string;
  companyName: string;
  country: string;
  currency?: string;
  memberSince?: string;
  isVerified: boolean;
  groups: readonly ProfileFieldGroup[];
  completeness: ProfileCompleteness;
  onRequestUpdate: () => void;
}

const ProfileSection: FC<ProfileSectionProps> = ({
  logoKey,
  companyName,
  country,
  currency,
  memberSince,
  isVerified,
  groups,
  completeness,
  onRequestUpdate,
}) => {
  const logo = useStoredImage(logoKey);
  const percent =
    completeness.total === 0
      ? 0
      : Math.round((completeness.done / completeness.total) * 100);
  const isComplete = completeness.missing.length === 0;

  return (
    <section aria-label="Business profile" className="space-y-6">
      <Panel className="motion-safe:animate-fade-up">
        <div aria-hidden="true" className="inverted relative h-24 sm:h-28">
          <div className="absolute inset-0 bg-[radial-gradient(var(--muted-text)_1px,transparent_1px)] bg-size-[14px_14px] opacity-30" />
        </div>

        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4 sm:-mt-12">
            <AvatarUploadField
              name={companyName}
              src={logo.src}
              label="Company logo"
              shape="rounded"
              size="xl"
              layout="stacked"
              onSave={logo.save}
              onRemove={logo.remove}
              frameClassName="rounded-2xl bg-surface p-1 shadow-md"
            />

            <Button
              variant="secondary"
              onClick={onRequestUpdate}
              className="group"
            >
              Request an update
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Button>
          </div>

          <div className="mt-4 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="min-w-0 text-xl font-bold tracking-tight wrap-break-word text-foreground sm:text-2xl">
                {companyName}
              </h2>
              <Badge dot tone={isVerified ? "success" : "warning"}>
                {isVerified ? "Verified" : "Verification pending"}
              </Badge>
            </div>

            <ul className="mt-3 flex flex-wrap gap-2">
              <MetaChip
                icon={<GlobeIcon aria-hidden="true" className="size-3.5" />}
              >
                Supplier · {country}
              </MetaChip>
              {currency && (
                <MetaChip
                  icon={<WalletIcon aria-hidden="true" className="size-3.5" />}
                >
                  Invoices in {currency}
                </MetaChip>
              )}
              {memberSince && (
                <MetaChip icon={<CalendarIcon className="size-3.5" />}>
                  Added {memberSince}
                </MetaChip>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border bg-hover/50 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center justify-between gap-3 sm:w-56 sm:shrink-0">
              <span className="text-sm font-medium text-foreground">
                Profile completeness
              </span>
              <span className="text-sm font-semibold text-foreground tabular-nums">
                {percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Profile completeness"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-border"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-secondary-text">
            {isComplete
              ? "All business details are on file."
              : `Missing: ${completeness.missing.join(", ")}. Request an update to add them.`}
          </p>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        {groups.map((group, index) => (
          <Panel
            key={group.id}
            className={cn(
              "flex flex-col motion-safe:animate-fade-up",
              index === 0
                ? "motion-safe:[animation-delay:80ms]"
                : "motion-safe:[animation-delay:160ms]",
            )}
          >
            <header className="border-b border-border px-5 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-foreground">
                {group.title}
              </h2>
              <p className="mt-0.5 text-sm text-secondary-text">
                {group.description}
              </p>
            </header>

            <dl className="grid gap-1 p-2 sm:grid-cols-2 sm:p-3">
              {group.fields.map((field) => (
                <ProfileField key={field.label} {...field} />
              ))}
            </dl>
          </Panel>
        ))}
      </div>
    </section>
  );
};

export default ProfileSection;

const MetaChip: FC<{ icon: ReactNode; children: ReactNode }> = ({
  icon,
  children,
}) => (
  <li className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-secondary-text">
    {icon}
    <span className="truncate">{children}</span>
  </li>
);
