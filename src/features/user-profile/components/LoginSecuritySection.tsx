import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import Badge from "@/components/ui/Badge";
import Switch from "@/components/ui/Switch";
import { maskMobile } from "@/features/auth/auth.utils";
import SettingsCard, {
  SettingRow,
} from "@/features/user-profile/components/SettingsCard";
import { SECTION_BY_ID } from "@/features/user-profile/constants";
import type { UserProfile } from "@/features/user-profile/types";
import {
  formatDateTimePreview,
  scrollToSection,
} from "@/features/user-profile/utils";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { useState, type FC } from "react";

interface LoginSecuritySectionProps {
  mobile: string;
  sessionExpiresAt: number;
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
}

const LoginSecuritySection: FC<LoginSecuritySectionProps> = ({
  mobile,
  sessionExpiresAt,
  profile,
  onUpdate,
}) => {
  const { status, report } = useSaveStatus();
  const [confirmDisable, setConfirmDisable] = useState(false);
  const hasEmail = Boolean(profile.email);

  const setTwoStep = (enabled: boolean) => {
    if (!enabled) {
      setConfirmDisable(true); // turning security off needs a confirmation
      return;
    }
    report(onUpdate({ twoStepEnabled: true }), "Two-step verification on");
  };

  return (
    <SettingsCard
      section={SECTION_BY_ID.security}
      description="How you sign in and how we protect your account."
      status={status}
    >
      <div className="divide-y divide-border">
        <SettingRow
          title="Sign-in method"
          description={
            <>
              One-time code sent to{" "}
              <span className="font-medium text-foreground tabular-nums">
                {maskMobile(mobile)}
              </span>
              . This portal doesn’t use passwords.
            </>
          }
          control={
            <Badge tone="success" dot>
              Active
            </Badge>
          }
        />

        <SettingRow
          title="Two-step verification"
          descriptionId="two-step-description"
          description={
            hasEmail ? (
              "Also confirm new sign-ins with a code sent to your email."
            ) : (
              <>
                Add an email first.{" "}
                <button
                  type="button"
                  onClick={() => scrollToSection("personal")}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Go to Personal information
                </button>
              </>
            )
          }
          control={
            <Switch
              label="Two-step verification"
              describedBy="two-step-description"
              checked={profile.twoStepEnabled}
              disabled={!hasEmail}
              onChange={setTwoStep}
            />
          }
        />

        <SettingRow
          title="Sign-in alerts"
          descriptionId="login-alerts-description"
          description="Get a notification when your account is used on a new device."
          control={
            <Switch
              label="Sign-in alerts"
              describedBy="login-alerts-description"
              checked={profile.loginAlerts}
              onChange={(loginAlerts) =>
                report(
                  onUpdate({ loginAlerts }),
                  loginAlerts ? "Alerts on" : "Alerts off",
                )
              }
            />
          }
        />

        <SettingRow
          title="Current session"
          description={`Signed in on this device until ${formatDateTimePreview(
            new Date(sessionExpiresAt),
            profile,
          )}.`}
          control={
            <button
              type="button"
              onClick={() => scrollToSection("sessions")}
              className="text-sm font-medium text-foreground underline underline-offset-4"
            >
              Manage sessions
            </button>
          }
        />
      </div>

      <ConfirmDialog
        open={confirmDisable}
        title="Turn off two-step verification?"
        description="Your account will be protected by the mobile code only."
        confirmLabel="Turn off"
        tone="danger"
        onCancel={() => setConfirmDisable(false)}
        onConfirm={() => {
          setConfirmDisable(false);
          report(
            onUpdate({ twoStepEnabled: false }),
            "Two-step verification off",
          );
        }}
      />
    </SettingsCard>
  );
};

export default LoginSecuritySection;
