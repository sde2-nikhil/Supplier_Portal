import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { APP_ROUTES } from "@/constants/routes";
import { maskMobile } from "@/features/auth/auth.utils";
import SettingsCard from "@/features/user-profile/components/SettingsCard";
import {
  EMAIL_MAX,
  JOB_TITLE_MAX,
  NAME_MAX,
  SECTION_BY_ID,
} from "@/features/user-profile/constants";
import type {
  PersonalInfoErrors,
  PersonalInfoValues,
  UserProfile,
} from "@/features/user-profile/types";
import { clean, validatePersonalInfo } from "@/features/user-profile/utils";
import { useFromState } from "@/hooks/useBackNavigation";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { cn } from "@/utils/cn";
import {
  useEffect,
  useRef,
  useState,
  type FC,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Link } from "react-router-dom";

interface PersonalInfoSectionProps {
  name: string;
  mobile: string;
  roleLabel: string;
  profile: UserProfile;
  onSave: (values: PersonalInfoValues) => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

const ViewField: FC<{ label: string; children: ReactNode; hint?: string }> = ({
  label,
  children,
  hint,
}) => (
  <div className="min-w-0 rounded-lg p-3 transition-colors hover:bg-hover">
    <dt className="text-xs font-medium tracking-wide text-secondary-text uppercase">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-medium wrap-break-word text-foreground">
      {children}
    </dd>
    {hint && <p className="mt-1 text-xs text-secondary-text">{hint}</p>}
  </div>
);

const Missing: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="font-normal text-muted-text italic">{children}</span>
);

const PersonalInfoSection: FC<PersonalInfoSectionProps> = ({
  name,
  mobile,
  roleLabel,
  profile,
  onSave,
  onDirtyChange,
}) => {
  const fromState = useFromState();
  const { status, report } = useSaveStatus();
  const formRef = useRef<HTMLFormElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PersonalInfoValues>({
    name,
    jobTitle: profile.jobTitle,
    email: profile.email,
  });
  const [touched, setTouched] = useState<
    Partial<Record<keyof PersonalInfoValues, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);

  const errors: PersonalInfoErrors = editing
    ? validatePersonalInfo(draft, { twoStepEnabled: profile.twoStepEnabled })
    : {};

  const dirty =
    editing &&
    (clean(draft.name) !== clean(name) ||
      clean(draft.jobTitle) !== clean(profile.jobTitle) ||
      clean(draft.email).toLowerCase() !== profile.email.toLowerCase());

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  const startEditing = () => {
    setDraft({ name, jobTitle: profile.jobTitle, email: profile.email });
    setTouched({});
    setSubmitted(false);
    setEditing(true);
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLInputElement>("input")?.focus(),
    );
  };

  const stopEditing = () => {
    setEditing(false);
    requestAnimationFrame(() => editButtonRef.current?.focus());
  };

  const fieldError = (key: keyof PersonalInfoValues) =>
    touched[key] || submitted ? errors[key] : undefined;

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const firstInvalid = (
      ["name", "jobTitle", "email"] as (keyof PersonalInfoValues)[]
    ).find((key) => errors[key]);
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    if (!dirty) {
      stopEditing();
      return;
    }

    const persisted = onSave({
      name: clean(draft.name),
      jobTitle: clean(draft.jobTitle),
      email: clean(draft.email).toLowerCase(),
    });
    report(persisted, "Profile updated");
    stopEditing();
  };

  const update = (key: keyof PersonalInfoValues, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return (
    <SettingsCard
      section={SECTION_BY_ID.personal}
      description="Your name and contact details as ARB sees them."
      status={status}
      actions={
        !editing && (
          <Button
            ref={editButtonRef}
            variant="secondary"
            className="h-9 px-3"
            onClick={startEditing}
          >
            Edit
          </Button>
        )
      }
    >
      {editing ? (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          onKeyDown={(event) => {
            if (event.key === "Escape" && !dirty) stopEditing();
          }}
          className="space-y-5 motion-safe:animate-fade-in"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Full name *"
              name="name"
              autoComplete="name"
              maxLength={NAME_MAX}
              value={draft.name}
              error={fieldError("name")}
              onChange={(event) => update("name", event.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            />
            <TextField
              label="Job title"
              name="jobTitle"
              autoComplete="organization-title"
              maxLength={JOB_TITLE_MAX}
              placeholder="e.g. Sales manager"
              value={draft.jobTitle}
              error={fieldError("jobTitle")}
              onChange={(event) => update("jobTitle", event.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, jobTitle: true }))}
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={EMAIL_MAX}
              placeholder="name@company.com"
              hint="Used for email notifications and two-step verification."
              value={draft.email}
              error={fieldError("email")}
              onChange={(event) => update("email", event.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            />
            <TextField
              label="Mobile number"
              value={maskMobile(mobile)}
              disabled
              readOnly
              hint="Used to sign in. Contact ARB support to change it."
            />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={stopEditing}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitted && Object.keys(errors).length > 0}
            >
              Save changes
            </Button>
          </div>
        </form>
      ) : (
        <dl className="-m-3 grid gap-1 sm:grid-cols-2 motion-safe:animate-fade-in">
          <ViewField label="Full name">
            {name || <Missing>Not added</Missing>}
          </ViewField>
          <ViewField label="Job title">
            {profile.jobTitle || <Missing>Not added</Missing>}
          </ViewField>
          <ViewField label="Email">
            {profile.email ? (
              <span className="break-all">{profile.email}</span>
            ) : (
              <Missing>Not added</Missing>
            )}
          </ViewField>
          <ViewField label="Mobile number" hint="Used to sign in.">
            {maskMobile(mobile)}
          </ViewField>
          <ViewField label="Role" hint="Assigned by your administrator.">
            {roleLabel}
          </ViewField>
          <div className={cn("flex items-end p-3")}>
            <Link
              to={APP_ROUTES.support}
              state={fromState}
              className="text-xs font-medium text-secondary-text underline underline-offset-4 hover:text-foreground"
            >
              Need to change your mobile or role? Contact support
            </Link>
          </div>
        </dl>
      )}
    </SettingsCard>
  );
};

export default PersonalInfoSection;
