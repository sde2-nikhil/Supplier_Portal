export interface ComputePositionArgs {
  trigger: HTMLElement;
  portalTarget: HTMLElement;
  popup: HTMLElement | null;
  list: HTMLElement | null;
  footer: HTMLElement | null;
}

export interface PopupPosition {
  placement: "top" | "bottom";
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}
