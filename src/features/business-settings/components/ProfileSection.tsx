import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Panel from "@/components/ui/Panel";
import ProfileField from "@/features/business-settings/components/ProfileField";
import type { ProfileField as PFData } from "@/features/business-settings/types";
import { type FC } from "react";

interface ProfileSectionProps {
  companyName: string;
  country: string;
  isVerified: boolean;
  fields: readonly PFData[];
  onRequestUpdate: () => void;
}

const ProfileSection: FC<ProfileSectionProps> = ({
  companyName,
  country,
  isVerified,
  fields,
  onRequestUpdate,
}) => {
  return (
    <section aria-label="Business profile" className="space-y-6">
      <Panel className="p-5 sm:p-6">
        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-5">
          <Avatar
            name={companyName}
            size="md"
            className="size-14 rounded-xl text-xl"
          />

          <div className="min-w-0">
            <h2 className="wrap-break-word text-lg font-semibold text-foreground">
              {companyName}
            </h2>
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              Supplier · {country}
            </p>
            <Badge
              className="mt-3"
              dot
              tone={isVerified ? "success" : "warning"}
            >
              {isVerified ? "Verified" : "Verification pending"}
            </Badge>
          </div>

          <Button
            className="col-start-2 row-start-2 justify-self-start sm:col-start-3 sm:row-start-1 sm:justify-self-end"
            onClick={onRequestUpdate}
            variant="secondary"
          >
            Request an update
          </Button>
        </div>
      </Panel>

      <Panel className="p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">
          Business information
        </h2>

        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 min-[22.5rem]:grid-cols-2 sm:mt-7 sm:gap-y-7">
          {fields.map((field) => (
            <ProfileField
              key={field.label}
              label={field.label}
              value={field.value}
            />
          ))}
        </dl>
      </Panel>
    </section>
  );
};

export default ProfileSection;
