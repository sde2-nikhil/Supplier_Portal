import BrandMark from "@/components/common/BrandMark";
import SidebarNav from "@/components/layout/SidebarNav";
import SupplierCard from "@/components/layout/SupplierCard";
import UserCard from "@/components/layout/UserCard";
import { CloseIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { useScrollActiveNavIntoView } from "@/hooks/useScrollActiveNavIntoView";
import { useRef, type FC } from "react";
import { Link } from "react-router-dom";

interface SidebarContentProps {
  onNavigate?: () => void;
  onClose?: () => void;
  active?: boolean;
}

const SidebarContent: FC<SidebarContentProps> = ({
  onNavigate,
  onClose,
  active = true,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollActiveNavIntoView(scrollRef, active);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 space-y-4 pb-3 pt-5">
        <div className="flex items-center justify-between gap-3 px-5">
          <Link
            to={ROUTES.app}
            onClick={onNavigate}
            aria-label="ARB Supplier Portal, overview"
            className="min-w-0 rounded-md"
          >
            <BrandMark />
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover-invert"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <SupplierCard onNavigate={onNavigate} />
      </div>

      <div
        ref={scrollRef}
        data-drawer-scroll
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] [scrollbar-gutter-stable]"
      >
        <SidebarNav onNavigate={onNavigate} />
      </div>

      <div className="shrink-0">
        <UserCard onNavigate={onNavigate} />
      </div>
    </div>
  );
};

export default SidebarContent;
