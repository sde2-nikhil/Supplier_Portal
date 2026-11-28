import { ROUTES } from "@/constants/routes";

export const SUPPORT_EMAIL: string = String(
  import.meta.env.VITE_SUPPORT_EMAIL ?? "",
).trim();

export type LandingLink =
  | { id: string; label: string; kind: "anchor"; href: string }
  | { id: string; label: string; kind: "route"; to: string };

export const LANDING_NAV: readonly LandingLink[] = [
  { id: "how", label: "How it works", kind: "anchor", href: "#how-it-works" },
  { id: "help", label: "Help centre", kind: "route", to: ROUTES.help },
];

export const HERO = {
  eyebrow: "Building stronger supply partnerships",
  headline: ["Your business.", "Our next chapter."],
  description:
    "Connect with ARB Accessories. Share your catalogue, respond to opportunities and manage your orders — all in one place.",
  primaryCta: "Become a supplier",
  secondaryCta: "Already a partner? Sign in",
  meta: "Domestic & overseas · Goods & services",
} as const;

export type WorkspaceIconKey = "order" | "catalogue" | "delivery" | "accounts";

export interface WorkspaceItem {
  id: string;
  icon: WorkspaceIconKey;
  title: string;
  description: string;
  wide?: boolean;
  trailing?: "check" | "link";
}

export const WORKSPACE_TITLE = "Your connected workspace";

export const WORKSPACE_ITEMS: readonly WorkspaceItem[] = [
  {
    id: "order",
    icon: "order",
    title: "New purchase order",
    description: "Ready for your confirmation",
    wide: true,
    trailing: "check",
  },
  {
    id: "catalogue",
    icon: "catalogue",
    title: "Your catalogue",
    description: "Ready for opportunities",
  },
  {
    id: "delivery",
    icon: "delivery",
    title: "Every delivery",
    description: "Clear, shared progress",
  },
  {
    id: "accounts",
    icon: "accounts",
    title: "Clarity on your accounts",
    description: "Invoices, payments and statements",
    wide: true,
    trailing: "link",
  },
];

export const HOW_IT_WORKS = {
  eyebrow: "A simple way to work together",
  title: "From your first enquiry to your next order.",
  steps: [
    {
      id: "01",
      title: "Introduce your business",
      description:
        "Register your company and share the products or services you supply.",
    },
    {
      id: "02",
      title: "Connect with opportunities",
      description:
        "Respond to relevant enquiries and share clear, complete quotations.",
    },
    {
      id: "03",
      title: "Keep everything moving",
      description:
        "Manage orders, delivery updates and account statements together.",
    },
  ],
} as const;

export const FOOTER = {
  company: "ARB Accessories Pvt Ltd",
  tagline: "Supplier collaboration",
  contact: "Contact support",
} as const;
