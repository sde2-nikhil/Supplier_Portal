import AvatarUploadField from "@/components/common/AvatarUploadField";
import Badge from "@/components/ui/Badge";
import { CheckCircleIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { maskMobile } from "@/features/auth/auth.utils";
import type { ProfileSectionId } from "@/features/user-profile/types";
import { scrollToSection } from "@/features/user-profile/utils";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface ProfileHeroProps {
  name: string;
  roleLabel: string;
  businessName: string;
  mobile: string;
  email: string;
  jobTitle: string;
  twoStepEnabled: boolean;
  avatarSrc: string | null;
  onAvatarSave: (dataUrl: string) => boolean;
  onAvatarRemove: () => void;
}

interface StrengthItem {
  label: string;
  done: boolean;
  section: ProfileSectionId;
}

const ProfileHero: FC<ProfileHeroProps> = ({
  name,
  roleLabel,
  businessName,
  mobile,
  email,
  jobTitle,
  twoStepEnabled,
  avatarSrc,
  onAvatarSave,
  onAvatarRemove,
}) => {
  const checklist: StrengthItem[] = [
    {
      label: "Add a profile photo",
      done: Boolean(avatarSrc),
      section: "personal",
    },
    {
      label: "Add your job title",
      done: Boolean(jobTitle),
      section: "personal",
    },
    {
      label: "Add an email address",
      done: Boolean(email),
      section: "personal",
    },
    {
      label: "Turn on two-step verification",
      done: twoStepEnabled,
      section: "security",
    },
  ];
  const done = checklist.filter((item) => item.done).length;
  const percent = Math.round((done / checklist.length) * 100);
  const todo = checklist.filter((item) => !item.done);

  return (
    <Panel className="motion-safe:animate-fade-up">
      <div aria-hidden="true" className="inverted relative h-24 sm:h-32">
        <div className="absolute inset-0 bg-[radial-gradient(var(--muted-text)_1px,transparent_1px)] bg-size-[14px_14px] opacity-30" />
      </div>

      <div className="grid gap-6 px-5 pb-5 sm:px-6 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <AvatarUploadField
            name={name}
            src={avatarSrc}
            label="Profile photo"
            layout="stacked"
            size="xl"
            onSave={onAvatarSave}
            onRemove={onAvatarRemove}
            className="-mt-12 sm:-mt-14"
            frameClassName="rounded-full bg-surface p-1.5 shadow-md"
          />

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className="min-w-0 text-2xl font-bold tracking-tight wrap-break-word text-foreground">
              {name || "Your name"}
            </h2>
            <Badge tone="attention">{roleLabel}</Badge>
          </div>
          <p className="mt-1 text-sm wrap-break-word text-secondary-text">
            {[jobTitle, businessName].filter(Boolean).join(" · ")}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2 text-xs text-secondary-text">
            <li className="rounded-full border border-border px-2.5 py-1 tabular-nums">
              {maskMobile(mobile)}
            </li>
            <li className="max-w-full truncate rounded-full border border-border px-2.5 py-1">
              {email || "No email added"}
            </li>
            <li className="rounded-full border border-border px-2.5 py-1">
              Two-step {twoStepEnabled ? "on" : "off"}
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-hover/50 p-4 lg:mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-foreground">
              Profile strength
            </span>
            <span className="font-semibold text-foreground tabular-nums">
              {percent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Profile strength"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-2 h-2 overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>

          {todo.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-success-foreground">
              <CheckCircleIcon className="size-4" />
              Your profile is complete.
            </p>
          ) : (
            <ul className="mt-3 space-y-1">
              {todo.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.section)}
                    className={cn(
                      "group flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-sm text-secondary-text transition-colors hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-3.5 shrink-0 rounded-full border border-current"
                    />
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="ml-auto opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Panel>
  );
};

export default ProfileHero;
