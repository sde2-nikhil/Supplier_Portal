export type LandingLink =
  | { id: string; label: string; kind: "anchor"; href: string }
  | { id: string; label: string; kind: "route"; to: string };

export type WorkspaceIconKey = "order" | "catalogue" | "delivery" | "accounts";

export interface WorkspaceItem {
  id: string;
  icon: WorkspaceIconKey;
  title: string;
  description: string;
  wide?: boolean;
  trailing?: "check" | "link";
}
