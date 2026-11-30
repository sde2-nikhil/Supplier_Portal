import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { getSafeRedirect } from "@/utils/navigation";
import {
  type ComponentType,
  type FC,
  type ReactNode,
  type SVGProps,
} from "react";

export const ROW =
  "flex flex-col gap-3 px-5 py-4 @md:flex-row @md:items-center @md:gap-4 sm:px-6";

export const BUTTON_POSITION = "ml-14 self-start @md:ml-0 @md:self-center";

export const TONES = {
  default: "border-primary inverted",
  danger: "border-danger-border bg-danger-surface text-danger-foreground",
} as const;

export const ActionList: FC<{ children: ReactNode }> = ({ children }) => {
  return <ul className="@container divide-y divide-border">{children}</ul>;
};

interface Action {
  label: string;
  to?: string;
  onClick?: () => void;
}

interface ActionListItemProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  subtitle?: string;
  action: Action;
  onAction?: () => void;
  tone?: keyof typeof TONES;
}

const ActionListItem: FC<ActionListItemProps> = ({
  icon: Icon,
  title,
  subtitle,
  action,
  onAction,
  tone = "default",
}) => {
  const buttonContent = (
    <>
      {action.label}
      <ArrowRightIcon className="size-4" />
    </>
  );

  const handleClick = action.onClick ?? onAction;

  return (
    <li className={ROW}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg border",
            TONES[tone],
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="wrap-break-word font-medium text-foreground">
            {tone === "danger" && <span className="sr-only">Urgent: </span>}
            {title}
          </p>
          {subtitle && (
            <p className="mt-0.5 wrap-break-word text-sm text-secondary-text">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action.to ? (
        <ButtonLink
          to={getSafeRedirect(action.to, ROUTES.app)}
          onClick={handleClick}
          variant="secondary"
          className={cn("shrink-0", BUTTON_POSITION)}
        >
          {buttonContent}
        </ButtonLink>
      ) : (
        <Button
          type="button"
          onClick={handleClick}
          variant="secondary"
          className={cn("shrink-0", BUTTON_POSITION)}
        >
          {buttonContent}
        </Button>
      )}
    </li>
  );
};

export default ActionListItem;
