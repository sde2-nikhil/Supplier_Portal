import PageNotice from "@/components/common/PageNotice";
import Button from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/icons";
import Switch from "@/components/ui/Switch";
import SettingsCard from "@/features/user-profile/components/SettingsCard";
import {
  DEFAULT_NOTIFICATIONS,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TOPICS,
  SECTION_BY_ID,
} from "@/features/user-profile/constants";
import type {
  NotificationChannel,
  NotificationMatrix,
  NotificationTopic,
  UserProfile,
} from "@/features/user-profile/types";
import { scrollToSection } from "@/features/user-profile/utils";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface NotificationPreferencesSectionProps {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
}

const GRID =
  "md:grid md:grid-cols-[minmax(0,1fr)_repeat(3,5.5rem)] md:items-center md:gap-4";

const NotificationPreferencesSection: FC<
  NotificationPreferencesSectionProps
> = ({ profile, onUpdate }) => {
  const { status, report } = useSaveStatus();
  const hasEmail = Boolean(profile.email);
  const matrix = profile.notifications;

  const save = (next: NotificationMatrix, text = "Saved") =>
    report(onUpdate({ notifications: next }), text);

  const toggle = (
    topic: NotificationTopic,
    channel: NotificationChannel,
    value: boolean,
  ) => {
    const next = structuredClone(matrix);
    next[topic][channel] = value;
    save(next);
  };

  const muteNonEssential = () => {
    const next = structuredClone(matrix);
    for (const topic of NOTIFICATION_TOPICS) {
      next[topic.id] = {
        inApp: Boolean(topic.lockedInApp) || next[topic.id].inApp,
        email: Boolean(topic.lockedInApp) && next[topic.id].email,
        sms: Boolean(topic.lockedInApp) && next[topic.id].sms,
      };
    }
    save(next, "Non-essential emails & SMS muted");
  };

  const isDefault =
    JSON.stringify(matrix) === JSON.stringify(DEFAULT_NOTIFICATIONS);

  return (
    <SettingsCard
      section={SECTION_BY_ID.notifications}
      description="Choose what you hear about, and where."
      status={status}
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            className="h-9 px-3"
            onClick={muteNonEssential}
          >
            Mute non-essential
          </Button>
          <Button
            variant="ghost"
            className="h-9 px-3"
            disabled={isDefault}
            onClick={() =>
              save(structuredClone(DEFAULT_NOTIFICATIONS), "Defaults restored")
            }
          >
            Restore defaults
          </Button>
        </div>
      }
    >
      {!hasEmail && (
        <PageNotice
          icon={MailIcon}
          className="mb-5 rounded-lg border border-border bg-hover px-4 py-3"
        >
          Email alerts are off until you{" "}
          <button
            type="button"
            onClick={() => scrollToSection("personal")}
            className="font-medium text-foreground underline underline-offset-4"
          >
            add an email address
          </button>
          .
        </PageNotice>
      )}

      <div role="table" aria-label="Notification preferences">
        <div role="rowgroup" className="hidden md:block">
          <div
            role="row"
            className={cn(
              GRID,
              "border-b border-border pb-2 text-xs font-medium tracking-wide text-secondary-text uppercase",
            )}
          >
            <span role="columnheader">Topic</span>
            {NOTIFICATION_CHANNELS.map((channel) => (
              <span
                key={channel.id}
                role="columnheader"
                className="text-center"
              >
                {channel.label}
              </span>
            ))}
          </div>
        </div>

        <div role="rowgroup" className="divide-y divide-border">
          {NOTIFICATION_TOPICS.map((topic) => (
            <div
              key={topic.id}
              role="row"
              className={cn(GRID, "py-4 last:pb-0")}
            >
              <div role="rowheader" className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {topic.label}
                </p>
                <p className="mt-0.5 text-sm text-secondary-text">
                  {topic.description}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 md:contents">
                {NOTIFICATION_CHANNELS.map((channel) => {
                  const locked = channel.id === "inApp" && topic.lockedInApp;
                  const noEmail = channel.id === "email" && !hasEmail;
                  const checked = noEmail
                    ? false
                    : matrix[topic.id][channel.id];

                  return (
                    <div
                      key={channel.id}
                      role="cell"
                      className="flex flex-col items-center gap-1 rounded-lg border border-border px-2 py-2.5 md:border-0 md:p-0"
                    >
                      <span className="text-xs text-secondary-text md:hidden">
                        {channel.label}
                      </span>
                      <Switch
                        size="sm"
                        label={`${topic.label}: ${channel.label}`}
                        checked={checked}
                        disabled={locked || noEmail}
                        onChange={(value) =>
                          toggle(topic.id, channel.id, value)
                        }
                      />
                      {locked && (
                        <span className="text-[10px] text-muted-text">
                          Required
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SettingsCard>
  );
};

export default NotificationPreferencesSection;
