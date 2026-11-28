import Avatar from "@/components/ui/Avatar";
import { ChevronRightIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface SupplierCardProps {
  onNavigate?: () => void;
}

const SupplierCard: FC<SupplierCardProps> = ({ onNavigate }) => {
  const { session } = useAuth();

  if (!session) return null;

  const { supplier } = session;

  return (
    <Link
      to={APP_ROUTES.settings}
      onClick={onNavigate}
      title={supplier.name}
      className="mx-4 flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover-invert"
    >
      <Avatar name={supplier.name} size="sm" className="rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {supplier.name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-secondary-text">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-foreground"
          />
          {supplier.verified ? "Verified supplier" : "Verification pending"}
        </p>
      </div>
      <ChevronRightIcon className="size-4 shrink-0 text-secondary-text" />
    </Link>
  );
};

export default SupplierCard;
