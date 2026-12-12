import type { ReactNode } from "react";

export type ToastVariant =
  | "success"
  | "error"
  | "danger"
  | "warning"
  | "caution"
  | "info"
  | "attention"
  | "neutral"
  | "loading";

export type ToastDismissReason =
  "auto" | "user" | "swipe" | "action" | "overflow" | "programmatic";

export interface ToastAction {
  label: string;
  onClick: () => void;
  dismiss?: boolean;
}

export interface ToastOptions {
  id?: string;
  description?: ReactNode;
  duration?: number;
  dismissible?: boolean;
  action?: ToastAction;
  icon?: ReactNode;
  onDismiss?: (toast: Toast, reason: ToastDismissReason) => void;
}

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: ReactNode;
  description?: ReactNode;
  duration: number;
  dismissible: boolean;
  action?: ToastAction;
  icon?: ReactNode;
  onDismiss?: ToastOptions["onDismiss"];
  count: number;
  version: number;
  state: "open" | "closing";
}

export type ToastUpdate = Partial<ToastOptions> & {
  variant?: ToastVariant;
  title?: ReactNode;
};

type Resolvable<A> = ReactNode | ((arg: A) => ReactNode);

export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: Resolvable<T>;
  error: Resolvable<unknown>;
}

export type ToastPauseReason = "hover" | "focus" | "drag" | "hidden";

export interface ToastSnapshot {
  toasts: readonly Toast[];
  paused: boolean;
}
