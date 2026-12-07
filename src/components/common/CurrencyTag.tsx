import { getCurrencySymbol } from "@/utils/currency.utils";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface CurrencyTagProps {
  currency: string;
  variant?: "chip" | "cell";
  className?: string;
}

const CurrencyTag: FC<CurrencyTagProps> = ({
  currency,
  variant = "chip",
  className,
}) => {
  return (
    <>
      {variant === "cell" ? (
        <span className={cn("inline-flex items-center gap-1.5", className)}>
          <span className="flex size-6 items-center justify-center rounded-md bg-hover text-xs font-semibold">
            {getCurrencySymbol(currency)}
          </span>
          {currency}
        </span>
      ) : (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs",
            className,
          )}
        >
          <span className="font-semibold text-foreground">
            {getCurrencySymbol(currency)}
          </span>
          {currency}
        </span>
      )}
    </>
  );
};

export default CurrencyTag;
