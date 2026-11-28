import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { findNavItem } from "@/utils/navigation.utils";
import { type FC } from "react";
import { useLocation } from "react-router-dom";

const Placeholder: FC = () => {
  const { pathname } = useLocation();
  const title = findNavItem(pathname)?.label ?? "This page";

  return (
    <div className={`mx-auto ${PAGE_MAX_WIDTH}`}>
      <title>{`${title} · Supplier Portal`}</title>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-secondary-text">This screen is coming soon.</p>
    </div>
  );
};

export default Placeholder;
