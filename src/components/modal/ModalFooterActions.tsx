import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import type { ComponentProps, FC, ReactNode } from "react";

type ButtonProps = ComponentProps<typeof Button>;

interface ModalFooterAction extends Pick<
  ButtonProps,
  "type" | "variant" | "disabled" | "loading" | "onClick" | "form"
> {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
}

interface ModalFooterActionsProps {
  actions: readonly ModalFooterAction[];
  alignment?: "right" | "between" | "split";
}

const ModalFooterActions: FC<ModalFooterActionsProps> = ({
  actions,
  alignment = "right",
}) => (
  <div
    className={cn(
      "flex w-full flex-nowrap items-center",
      alignment === "right" && "justify-end gap-2",
      alignment === "between" && "justify-between gap-3",
      alignment === "split" && "justify-between gap-3 sm:justify-end",
    )}
  >
    {actions.map(({ id, label, icon, ...buttonProps }) => (
      <Button
        key={id}
        {...buttonProps}
        className="min-w-0 flex-1 whitespace-nowrap px-2 text-xs sm:flex-none sm:px-4 sm:text-sm"
      >
        {label}
        {icon}
      </Button>
    ))}
  </div>
);

export default ModalFooterActions;
