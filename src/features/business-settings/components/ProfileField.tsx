import { type FC } from "react";
import type { ProfileField as ProfileFieldData } from "@/features/business-settings/types";
import { isProvided } from "@/features/business-settings/utils";
import { cn } from "@/utils/cn";
import { NOT_PROVIDED } from "@/features/business-settings/constants";
import { sanitizeUrl } from "@/utils/sanitize.utils";

type ProfileFieldProps = ProfileFieldData;

const ProfileField: FC<ProfileFieldProps> = ({
  label,
  value,
  icon: Icon,
  href,
  wide = false,
}) => {
  const safeHref = sanitizeUrl(href);
  const provided = isProvided(value);

  return (
    <div
      className={cn(
        "group flex min-w-0 items-start gap-3 rounded-lg p-3 transition-colors hover:bg-hover sm:p-3.5",
        wide && "sm:col-span-2",
      )}
    >
      {Icon && (
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-secondary-text transition-colors group-hover:text-foreground"
        >
          <Icon className="size-4" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <dt className="text-xs font-medium tracking-wide text-secondary-text uppercase">
          {label}
        </dt>
        <dd
          className={cn(
            "mt-1 text-sm wrap-break-word",
            provided ? "font-medium text-foreground" : "text-muted-text italic",
          )}
        >
          {provided && safeHref ? (
            <a
              href={safeHref}
              className="underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {value}
            </a>
          ) : provided ? (
            value
          ) : (
            NOT_PROVIDED
          )}
        </dd>
      </div>
    </div>
  );
};

export default ProfileField;
