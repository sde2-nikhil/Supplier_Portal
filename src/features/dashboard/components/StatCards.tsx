import {
  ArrowUpRightIcon,
  BagIcon,
  ClipboardIcon,
  DocumentIcon,
  TruckIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import type { DashboardStats } from "@/features/dashboard/types";
import { formatCount, formatCurrency } from "@/utils/format.utils";
import { type ComponentType, type FC, type SVGProps } from "react";
import { Link } from "react-router-dom";

interface StatDef {
  id: string;
  label: string;
  value: string;
  caption: string;
  to: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

interface StatCardsProps {
  stats: DashboardStats;
}

const StatCards: FC<StatCardsProps> = ({ stats }) => {
  const items: StatDef[] = [
    {
      id: "rfqs",
      label: "Open RFQs",
      value: formatCount(stats.openRfqs),
      caption: "Quotations to prepare",
      to: APP_ROUTES.rfqs,
      icon: DocumentIcon,
    },
    {
      id: "po-pending",
      label: "PO Pending",
      value: formatCount(stats.poPending),
      caption: "Orders awaiting acceptance",
      to: APP_ROUTES.purchaseOrders,
      icon: ClipboardIcon,
    },
    {
      id: "orders",
      label: "Active orders",
      value: formatCount(stats.activeOrders),
      caption: "Keep your commitments on track",
      to: APP_ROUTES.purchaseOrders,
      icon: BagIcon,
    },
    {
      id: "transit",
      label: "In transit",
      value: formatCount(stats.inTransit),
      caption: "Shipments on their way",
      to: APP_ROUTES.shipments,
      icon: TruckIcon,
    },
    {
      id: "balance",
      label: "Invoice balance",
      value: formatCurrency(stats.invoiceBalance, stats.currency),
      caption: `${stats.currency} · posted invoices only`,
      to: APP_ROUTES.invoices,
      icon: WalletIcon,
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
      {items.map(({ id, label, value, caption, to, icon: Icon }) => (
        <li key={id} className="min-w-0">
          <Link
            to={to}
            className="flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover-invert sm:p-5"
          >
            <span className="flex items-center justify-between gap-3 text-sm text-secondary-text">
              {label}
              <Icon className="size-5 shrink-0" />
            </span>
            <span className="mt-3 truncate text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
              {value}
            </span>

            <span className="mt-4 flex items-center justify-between gap-3 text-xs text-secondary-text">
              <span className="min-w-0">{caption}</span>
              <ArrowUpRightIcon className="size-4 shrink-0" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default StatCards;
