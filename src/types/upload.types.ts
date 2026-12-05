export type UploadKind = "pdf" | "image" | "spreadsheet" | "document" | "csv";

export interface UploadRules {
  maxFileSize: number;
  maxTotalSize?: number;
  maxFiles?: number;
  kinds: readonly UploadKind[];
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy?: string;
  file?: File;
}

export type UploadValidation = { ok: true } | { ok: false; message: string };

export interface UploadHandlers {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

export type UploadFn = (
  file: File,
  handlers: UploadHandlers,
) => Promise<UploadedFile>;
