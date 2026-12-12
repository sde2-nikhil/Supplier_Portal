import type { ReactNode } from "react";
import {
  AlertIcon,
  BellIcon,
  CheckCircleIcon,
  InfoIcon,
  OctagonAlertIcon,
  TriangleAlert,
  XCircleIcon,
} from "@/assets/icons/icons";
import Spinner from "@/components/ui/Spinner";
import type { ToastVariant } from "@/context/toast/toast.types";

interface VariantStyle {
  card: string;
  icon: string;
  progress: string;
  glyph: ReactNode;
}

const ICON = "size-5";

export const TOAST_VARIANTS: Record<ToastVariant, VariantStyle> = {
  success: {
    card: "border-success-border bg-success-surface text-success-foreground",
    icon: "text-success-icon",
    progress: "bg-success-icon",
    glyph: <CheckCircleIcon className={ICON} />,
  },
  info: {
    card: "border-info-border bg-info-surface text-info-foreground",
    icon: "text-info-foreground",
    progress: "bg-info-foreground",
    glyph: <InfoIcon className={ICON} />,
  },
  warning: {
    card: "border-warning-border bg-warning-surface text-warning-foreground",
    icon: "text-warning-icon",
    progress: "bg-warning-icon",
    glyph: <TriangleAlert className={ICON} />,
  },
  caution: {
    card: "border-caution-border bg-caution-surface text-caution-foreground",
    icon: "text-caution-foreground",
    progress: "bg-caution-foreground",
    glyph: <AlertIcon className={ICON} />,
  },
  error: {
    card: "border-danger-border bg-danger-surface text-danger-foreground",
    icon: "text-danger",
    progress: "bg-danger",
    glyph: <XCircleIcon className={ICON} />,
  },
  danger: {
    card: "border-transparent bg-[#b42318] text-white",
    icon: "text-white",
    progress: "bg-white/70",
    glyph: <OctagonAlertIcon className={ICON} />,
  },
  attention: {
    card: "border-attention-border bg-attention-surface text-attention-foreground",
    icon: "text-attention-dot",
    progress: "bg-attention-dot",
    glyph: <BellIcon className={ICON} />,
  },
  neutral: {
    card: "inverted border-border",
    icon: "text-foreground",
    progress: "bg-foreground/60",
    glyph: null,
  },
  loading: {
    card: "border-border bg-surface text-foreground",
    icon: "text-foreground",
    progress: "bg-foreground/40",
    glyph: <Spinner className={ICON} />,
  },
};
