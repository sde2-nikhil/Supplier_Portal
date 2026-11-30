import { PAGE_GUTTER } from "@/components/layout/layout";
import SupplierSwitcher from "@/components/layout/SupplierSwitcher";
import { BuildingIcon } from "@/components/ui/icons";
import { SAMPLE_SUPPLIER_LABEL } from "@/constants/app";
import { useAuth } from "@/hooks/useAuth";
import { type FC } from "react";

const ContextBar: FC = () => {
  const { session } = useAuth();
  if (!session) return null;

  return (
    <div
      className={`flex items-center justify-between gap-4 border-b border-border bg-surface py-2.5 text-[11px] text-secondary-text sm:text-xs ${PAGE_GUTTER}`}
    >
      <p className="hidden min-w-0 items-center gap-2 md:flex">
        <BuildingIcon className="size-4 shrink-0" />
        <span className="shrink-0">Buying company:</span>
        <strong className="truncate font-medium text-foreground">
          {session.buyingCompany}
        </strong>
      </p>

      <p className="shrink-0 md:hidden">{SAMPLE_SUPPLIER_LABEL}</p>

      <div className="flex min-w-0 items-center gap-3 md:ml-auto">
        <span className="hidden shrink-0 lg:inline">
          {SAMPLE_SUPPLIER_LABEL}
        </span>
        <SupplierSwitcher />
      </div>
    </div>
  );
};

export default ContextBar;
