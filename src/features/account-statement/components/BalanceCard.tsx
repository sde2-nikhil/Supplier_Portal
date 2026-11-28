import Panel from "@/components/ui/Panel";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BalanceCardProps {
  label: string;
  value: string;
  currency: string;
  highlight?: boolean;
}

const BalanceCard: FC<BalanceCardProps> = ({
  label,
  value,
  currency,
  highlight = false,
}) => {
  return (
    <Panel
      className={cn(
        "h-full p-4 sm:p-5",
        highlight && "border-success-border! bg-success-surface!",
      )}
    >
      <p className="text-sm text-secondary-text">{label}</p>
      <p className="mt-2 wrap-break-word text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-2 text-xs text-secondary-text">
        {currency} · ARB payable perspective
      </p>
    </Panel>
  );
};

export default BalanceCard;
