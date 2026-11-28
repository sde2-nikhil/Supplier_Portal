import Button from "@/components/ui/Button";
import { GridViewIcon, ListViewIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

type CatalogueView = "list" | "grid";

interface CatalogueViewToggleProps {
  view: CatalogueView;
  onChange: (view: CatalogueView) => void;
}

const options = [
  { value: "list", label: "List view", Icon: ListViewIcon },
  { value: "grid", label: "Grid view", Icon: GridViewIcon },
] as const;

const CatalogueViewToggle: FC<CatalogueViewToggleProps> = ({
  view,
  onChange,
}) => {
  return (
    <div
      className="inline-flex overflow-hidden rounded-md border border-border"
      role="group"
      aria-label="Catalogue view"
    >
      {options.map(({ value, label, Icon }) => {
        const active = view === value;
        return (
          <Button
            key={value}
            variant="ghost"
            size="md"
            aria-label={label}
            aria-pressed={active}
            className={cn(
              "h-9 w-10 rounded-none p-0 [&_svg]:size-5",
              active
                ? "bg-primary text-primary-foreground hover:bg-primary"
                : "bg-transparent hover:bg-transparent",
            )}
            onClick={() => onChange(value)}
          >
            <Icon className="size-6! shrink-0" />
          </Button>
        );
      })}
    </div>
  );
};

export default CatalogueViewToggle;
