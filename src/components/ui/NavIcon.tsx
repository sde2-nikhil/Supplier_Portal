import {
  BagIcon,
  BellIcon,
  BookIcon,
  BrandCustomerSupportIcon,
  BrandRegisterIcon,
  BrandReportsIcon,
  BrandWebsiteSettingsIcon,
  ChatIcon,
  ClipboardIcon,
  CubeIcon,
  DocumentIcon,
  GridIcon,
  ReceiptIcon,
  ReturnIcon,
  SettingsIcon,
  TruckIcon,
  WalletIcon,
  WrenchIcon,
} from "@/components/ui/icons";
import type { NavIconKey } from "@/types/navigation.types";
import { type ComponentType, type FC, type SVGProps } from "react";

const ICONS: Record<NavIconKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  overview: GridIcon,
  tasks: ClipboardIcon,
  catalogue: CubeIcon,
  rfqs: DocumentIcon,
  orders: BagIcon,
  shipments: TruckIcon,
  milestones: WrenchIcon,
  invoices: ReceiptIcon,
  returns: ReturnIcon,
  statement: WalletIcon,
  brandRegister: BrandRegisterIcon,
  brandReport: BrandReportsIcon,
  brandCustomerSupport: BrandCustomerSupportIcon,
  brandWebsiteSetting: BrandWebsiteSettingsIcon,
  support: ChatIcon,
  help: BookIcon,
  settings: SettingsIcon,
  notifications: BellIcon,
};

interface NavIconProps {
  name: NavIconKey;
  className?: string;
}

const NavIcon: FC<NavIconProps> = ({ name, className }) => {
  const Icon = ICONS[name];

  return <Icon className={className} />;
};

export default NavIcon;
