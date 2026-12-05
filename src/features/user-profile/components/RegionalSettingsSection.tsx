import LanguageSelect from "@/components/common/LanguageSelect";
import { ClockIcon } from "@/components/ui/icons";
import SegmentedControl from "@/components/ui/SegmentedControl";
import SelectField from "@/components/ui/SelectField";
import SettingsCard, {
  SettingRow,
} from "@/features/user-profile/components/SettingsCard";
import {
  DATE_FORMATS,
  SECTION_BY_ID,
  TIME_FORMATS,
} from "@/features/user-profile/constants";
import type { UserProfile } from "@/features/user-profile/types";
import {
  detectTimeZone,
  formatDateTimePreview,
  getTimeZoneOptions,
} from "@/features/user-profile/utils";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { useEffect, useMemo, useState, type FC } from "react";

interface RegionalSettingsSectionProps {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
}

const RegionalSettingsSection: FC<RegionalSettingsSectionProps> = ({
  profile,
  onUpdate,
}) => {
  const { status, report } = useSaveStatus();
  const timeZones = useMemo(() => getTimeZoneOptions(), []);
  const deviceZone = useMemo(() => detectTimeZone(), []);
  const [now, setNow] = useState(() => new Date());

  // Keep the live preview clock current.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const save = (patch: Partial<UserProfile>) => report(onUpdate(patch));

  return (
    <SettingsCard
      section={SECTION_BY_ID.regional}
      description="Language, time zone and how dates and times are shown."
      status={status}
    >
      <div className="divide-y divide-border">
        <SettingRow
          title="Language"
          description="Applies to the whole portal right away."
          control={<LanguageSelect variant="full" />}
        />

        <div className="space-y-4 py-4">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <SelectField
              label="Time zone"
              value={profile.timeZone}
              options={timeZones}
              onChange={(timeZone) => save({ timeZone })}
            />
            <button
              type="button"
              disabled={profile.timeZone === deviceZone}
              onClick={() => save({ timeZone: deviceZone })}
              className="h-11 rounded-lg px-3 text-sm font-medium text-foreground underline-offset-4 hover:underline disabled:cursor-default disabled:text-muted-text disabled:no-underline"
            >
              {profile.timeZone === deviceZone
                ? "Matches this device"
                : "Use this device’s time zone"}
            </button>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap">
            <SegmentedControl
              label="Date format"
              value={profile.dateFormat}
              options={DATE_FORMATS}
              onChange={(dateFormat) => save({ dateFormat })}
            />
            <SegmentedControl
              label="Time format"
              value={profile.timeFormat}
              options={TIME_FORMATS}
              onChange={(timeFormat) => save({ timeFormat })}
            />
          </div>
        </div>

        <div className="pt-4">
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-hover/50 px-4 py-3">
            <ClockIcon className="size-5 shrink-0 text-secondary-text" />
            <p className="min-w-0 text-sm text-secondary-text">
              Preview:{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {formatDateTimePreview(now, profile)}
              </span>{" "}
              <span className="break-all">
                ({profile.timeZone.replace(/_/g, " ")})
              </span>
            </p>
          </div>
        </div>
      </div>
    </SettingsCard>
  );
};

export default RegionalSettingsSection;
