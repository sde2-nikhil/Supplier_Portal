import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { type ComponentType, type FC, type SVGProps } from "react";

type EmptyStateAction =
  | { label: string; to: string; onClick?: never }
  | { label: string; onClick: () => void; to?: never };

interface EmptyStateProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description?: string;
  action?: EmptyStateAction;
}

const EmptyState: FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon className="size-8 text-secondary-text" />
      <p className="font-medium text-foreground">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-secondary-text">{description}</p>
      )}
      {action?.to ? (
        <ButtonLink to={action.to} variant="secondary" className="mt-3">
          {action.label}
        </ButtonLink>
      ) : action ? (
        <Button variant="secondary" className="mt-3" onClick={action.onClick}>
          {action.label}
        </Button>
      ) : null}
    </div>
  );
};

export default EmptyState;
