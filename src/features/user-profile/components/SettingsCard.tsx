import { AlertIcon, CheckCircleIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import type { ProfileSectionMeta } from "@/features/user-profile/types";
import type { SaveStatusState } from "@/hooks/useSaveStatus";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface SettingsCardProps {
  section: ProfileSectionMeta;
  description: string;
  status?: SaveStatusState | null;
  actions?: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "danger";
  children: ReactNode;
}

export const SaveStatusPill: FC<{ status?: SaveStatusState | null }> = ({
  status,
}) => (
  <span role="status" aria-live="polite" className="min-h-6">
    {status && (
      <span
        key={status.id}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium motion-safe:animate-fade-in",
          status.tone === "success" &&
            "border-success-border bg-success-surface text-success-foreground",
          status.tone === "warning" &&
            "border-caution-border bg-caution-surface text-caution-foreground",
          status.tone === "error" &&
            "border-danger-border bg-danger-surface text-danger-foreground",
        )}
      >
        {status.tone === "success" ? (
          <CheckCircleIcon className="size-3.5" />
        ) : (
          <AlertIcon className="size-3.5" />
        )}
        {status.text}
      </span>
    )}
  </span>
);

const SettingsCard: FC<SettingsCardProps> = ({
  section,
  description,
  status,
  actions,
  footer,
  tone = "default",
  children,
}) => {
  const Icon = section.icon;
  const headingId = `${section.id}-heading`;

  return (
    <section
      id={section.id}
      aria-labelledby={headingId}
      className="scroll-mt-36 motion-safe:animate-fade-up"
    >
      <Panel className={cn(tone === "danger" && "border-danger-border")}>
        <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                tone === "danger"
                  ? "border-danger-border bg-danger-surface text-danger-foreground"
                  : "border-border bg-hover text-foreground",
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <h2
                id={headingId}
                tabIndex={-1}
                className="text-lg font-semibold text-foreground outline-none"
              >
                {section.label}
              </h2>
              <p className="mt-0.5 text-sm text-secondary-text">
                {description}
              </p>
            </div>
          </div>

          {(status !== undefined || actions) && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 pl-12 sm:pl-0">
              {status !== undefined && <SaveStatusPill status={status} />}
              {actions}
            </div>
          )}
        </header>

        <div className="p-5 sm:p-6">{children}</div>

        {footer && (
          <div className="border-t border-border bg-hover/40 px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </Panel>
    </section>
  );
};

export default SettingsCard;

export const SettingRow: FC<{
  title: string;
  description?: ReactNode;
  control: ReactNode;
  descriptionId?: string;
}> = ({ title, description, control, descriptionId }) => (
  <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && (
        <div id={descriptionId} className="mt-0.5 text-sm text-secondary-text">
          {description}
        </div>
      )}
    </div>
    <div className="shrink-0">{control}</div>
  </div>
);
