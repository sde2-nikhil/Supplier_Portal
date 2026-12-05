import Badge from "@/components/ui/Badge";
import Panel from "@/components/ui/Panel";
import { CheckCircleIcon } from "@/components/ui/icons";
import type { CreateBusinessProfileInput } from "@/features/business-settings/types";
import { cleanText } from "@/features/business-settings/utils";
import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/format.utils";
import { type FC } from "react";

interface BusinessPreviewCardProps {
  values: CreateBusinessProfileInput;
  completed: number;
  total: number;
}

const NEXT_STEPS = [
  "The profile is created and becomes your active workspace.",
  "ARB reviews the legal details before it is verified.",
  "Add addresses, bank details and team members from Business settings.",
];

const BusinessPreviewCard: FC<BusinessPreviewCardProps> = ({
  values,
  completed,
  total,
}) => {
  const name = cleanText(values.name);
  const country = cleanText(values.country);
  const email = cleanText(values.contactEmail);
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="space-y-4">
      <Panel className="p-4 sm:p-5">
        <p className="text-xs font-semibold tracking-[0.16em] text-secondary-text uppercase">
          Live preview
        </p>

        <div className="inverted mt-3 rounded-xl border border-primary p-4 shadow-lg transition-all duration-300">
          <div className="flex items-start justify-between gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-foreground/25 text-sm font-semibold"
            >
              {name ? getInitials(name) : "?"}
            </span>
            <Badge tone="warning" dot>
              Under review
            </Badge>
          </div>
          <p
            className={cn(
              "mt-4 truncate font-semibold",
              !name && "text-muted-text",
            )}
            title={name || undefined}
          >
            {name || "Your business name"}
          </p>
          <p className="mt-1 truncate text-sm text-secondary-text">
            {country || "Country"} · {values.currency}
          </p>
          <p className="mt-1 truncate text-xs text-secondary-text">
            {email || "contact@company.com"}
          </p>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">
              Required details
            </span>
            <span className="text-secondary-text tabular-nums">
              {completed}/{total}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Required details completed"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={completed}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-hover"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </Panel>

      <Panel className="p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-foreground">
          What happens next
        </h2>
        <ol className="mt-3 space-y-3">
          {NEXT_STEPS.map((step) => (
            <li key={step} className="flex gap-2.5 text-sm text-secondary-text">
              <CheckCircleIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-foreground"
              />
              {step}
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
};

export default BusinessPreviewCard;
