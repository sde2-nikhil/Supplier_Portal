export type PopupAlign = "start" | "end";

export interface ComputePositionArgs {
  trigger: HTMLElement;
  portalTarget: HTMLElement;
  popup: HTMLElement | null;
  list: HTMLElement | null;
  header?: HTMLElement | null;
  footer: HTMLElement | null;
  width?: number;
  align?: PopupAlign;
}

export interface PopupPosition {
  placement: "top" | "bottom";
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}
