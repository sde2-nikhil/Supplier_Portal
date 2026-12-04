export type ImageErrorCode =
  "empty" | "type" | "size" | "corrupt" | "dimensions";

export interface ImageRules {
  maxSize: number;
  types?: readonly string[];
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export type ImageValidation =
  { ok: true } | { ok: false; code: ImageErrorCode; message: string };
