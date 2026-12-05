import { ThemeToggle } from "@/components/common/ThemeToggle";
import SegmentedControl from "@/components/ui/SegmentedControl";
import SettingsCard, {
  SettingRow,
} from "@/features/user-profile/components/SettingsCard";
import {
  DIGEST_OPTIONS,
  SECTION_BY_ID,
  WEEK_STARTS,
} from "@/features/user-profile/constants";
import type { UserProfile } from "@/features/user-profile/types";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { type FC } from "react";

interface AccountPreferencesSectionProps {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
}

const AccountPreferencesSection: FC<AccountPreferencesSectionProps> = ({
  profile,
  onUpdate,
}) => {
  const { status, report } = useSaveStatus();
  const hasEmail = Boolean(profile.email);

  return (
    <SettingsCard
      section={SECTION_BY_ID.preferences}
      description="Personalise how the portal looks and behaves for you."
      status={status}
    >
      <div className="divide-y divide-border">
        <SettingRow
          title="Appearance"
          description="System follows your device’s light or dark setting."
          control={<ThemeToggle />}
        />

        <div className="py-4">
          <SegmentedControl
            label="Email summary"
            value={profile.digest}
            options={DIGEST_OPTIONS}
            disabled={!hasEmail}
            onChange={(digest) => report(onUpdate({ digest }))}
          />
          {!hasEmail && (
            <p className="mt-2 text-xs text-secondary-text">
              Add an email in Personal information to receive summaries.
            </p>
          )}
        </div>

        <div className="pt-4">
          <SegmentedControl
            label="Week starts on"
            value={profile.weekStart}
            options={WEEK_STARTS}
            onChange={(weekStart) => report(onUpdate({ weekStart }))}
          />
        </div>
      </div>
    </SettingsCard>
  );
};

export default AccountPreferencesSection;
