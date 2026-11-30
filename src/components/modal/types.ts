import type { ComponentProps, ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: ReactNode;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
}

export type ModalSize = "sm" | "md" | "lg" | "xl";

export interface ModalLayoutProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  eyebrow?: string;
  description?: string;
  footer?: ReactNode;
  size?: ModalSize;
  closeLabel?: string;
  className?: string;
  bodyClassName?: string;
  footerClassName?: string;
}

export interface ModalFormShellProps {
  id?: string;
  onSubmit: NonNullable<ComponentProps<"form">["onSubmit"]>;
  children: ReactNode;
  error?: string;
  busy?: boolean;
  noValidate?: boolean;
  footer?: ReactNode;
  className?: string;
}

export interface ModalDetailGridItem {
  label: string;
  value?: ReactNode;
  fullWidth?: boolean;
  hidden?: boolean;
  className?: string;
}
