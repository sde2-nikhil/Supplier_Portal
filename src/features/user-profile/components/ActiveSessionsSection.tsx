import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { MonitorIcon, PhoneIcon } from "@/components/ui/icons";
import SettingsCard from "@/features/user-profile/components/SettingsCard";
import { SECTION_BY_ID } from "@/features/user-profile/constants";
import type { DeviceSession, UserProfile } from "@/features/user-profile/types";
import {
  describeCurrentDevice,
  formatDateTimePreview,
  formatRelativeTime,
} from "@/features/user-profile/utils";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { cn } from "@/utils/cn";
import { useMemo, useState, type FC } from "react";

interface ActiveSessionsSectionProps {
  profile: UserProfile;
  sessionExpiresAt: number;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
}

const DeviceIcon: FC<{
  device: DeviceSession["device"];
  current?: boolean;
}> = ({ device, current }) => {
  const Icon = device === "mobile" ? PhoneIcon : MonitorIcon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg border",
        current
          ? "inverted border-primary"
          : "border-border bg-hover text-foreground",
      )}
    >
      <Icon className="size-5" />
    </span>
  );
};

const ActiveSessionsSection: FC<ActiveSessionsSectionProps> = ({
  profile,
  sessionExpiresAt,
  onUpdate,
}) => {
  const { status, report } = useSaveStatus();
  const [confirmAll, setConfirmAll] = useState(false);
  const current = useMemo(() => describeCurrentDevice(), []);
  const others = profile.otherSessions;

  const signOut = (session: DeviceSession) =>
    report(
      onUpdate({
        otherSessions: others.filter((item) => item.id !== session.id),
      }),
      `Signed out of ${session.browser} on ${session.os}`,
    );

  return (
    <SettingsCard
      section={SECTION_BY_ID.sessions}
      description="Devices currently signed in to your account."
      status={status}
      footer={
        <p className="text-xs text-secondary-text">
          Demo: other devices are sample data stored in this browser.
        </p>
      }
    >
      <ul className="space-y-2">
        <li className="flex items-center gap-3 rounded-xl border border-primary bg-hover p-3 sm:p-4">
          <DeviceIcon device={current.device} current />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
              {current.browser} on {current.os}
              <Badge tone="success" dot>
                This device
              </Badge>
            </p>
            <p className="mt-0.5 text-xs text-secondary-text">
              Active now · expires{" "}
              {formatDateTimePreview(new Date(sessionExpiresAt), profile)}
            </p>
          </div>
        </li>

        {others.map((session) => (
          <li
            key={session.id}
            className="flex flex-col gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-hover/60 sm:flex-row sm:items-center sm:p-4 motion-safe:animate-fade-in"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <DeviceIcon device={session.device} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {session.browser} on {session.os}
                </p>
                <p className="truncate text-xs text-secondary-text">
                  {session.location} ·{" "}
                  {formatRelativeTime(session.lastActiveAt)}
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              className="h-8 self-start px-3 text-xs sm:self-center"
              onClick={() => signOut(session)}
            >
              Sign out
            </Button>
          </li>
        ))}
      </ul>

      {others.length === 0 ? (
        <p className="mt-4 text-sm text-secondary-text">
          No other devices are signed in.
        </p>
      ) : (
        <Button
          variant="ghost"
          className="mt-4 h-9 px-3 text-danger"
          onClick={() => setConfirmAll(true)}
        >
          Sign out of all other devices
        </Button>
      )}

      <ConfirmDialog
        open={confirmAll}
        title="Sign out of all other devices?"
        description={`${others.length} other ${others.length === 1 ? "device" : "devices"} will need to sign in again. This device stays signed in.`}
        confirmLabel="Sign out others"
        tone="danger"
        onCancel={() => setConfirmAll(false)}
        onConfirm={() => {
          setConfirmAll(false);
          report(onUpdate({ otherSessions: [] }), "Other devices signed out");
        }}
      />
    </SettingsCard>
  );
};

export default ActiveSessionsSection;
