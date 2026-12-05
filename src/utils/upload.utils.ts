import type {
  UploadKind,
  UploadRules,
  UploadValidation,
  UploadedFile,
} from "@/types/upload.types";
import { formatBytes, formatList, MB } from "@/utils/file.utils";

const KIND_CONFIG: Record<
  UploadKind,
  { label: string; extensions: readonly string[]; mimeTypes: readonly string[] }
> = {
  pdf: { label: "PDF", extensions: ["pdf"], mimeTypes: ["application/pdf"] },
  image: {
    label: "PNG/JPG",
    extensions: ["png", "jpg", "jpeg"],
    mimeTypes: ["image/png", "image/jpeg"],
  },
  spreadsheet: {
    label: "XLSX",
    extensions: ["xlsx", "xls"],
    mimeTypes: [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ],
  },
  document: {
    label: "DOCX",
    extensions: ["docx", "doc"],
    mimeTypes: [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ],
  },
  csv: {
    label: "CSV",
    extensions: ["csv"],
    mimeTypes: ["text/csv", "application/vnd.ms-excel"],
  },
};

export const DOCUMENT_UPLOAD_RULES: UploadRules = {
  maxFileSize: 10 * MB,
  maxTotalSize: 25 * MB,
  maxFiles: 5,
  kinds: ["pdf", "image", "spreadsheet", "document"],
};

export const getFileExtension = (name: string): string => {
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(index + 1).toLowerCase() : "";
};

export const buildUploadAccept = (kinds: readonly UploadKind[]): string =>
  kinds
    .flatMap((kind) => [
      ...KIND_CONFIG[kind].extensions.map((ext) => `.${ext}`),
      ...KIND_CONFIG[kind].mimeTypes,
    ])
    .join(",");

export const describeUploadRules = (rules: UploadRules): string => {
  const types = formatList(rules.kinds.map((kind) => KIND_CONFIG[kind].label));
  const parts = [`${types} · up to ${formatBytes(rules.maxFileSize)} each`];
  if (rules.maxFiles && rules.maxFiles > 1)
    parts.push(`max ${rules.maxFiles} files`);
  return parts.join(" · ");
};

export const validateUploadFile = (
  file: File,
  rules: UploadRules,
  existing: readonly Pick<UploadedFile, "name" | "size">[] = [],
): UploadValidation => {
  const extension = getFileExtension(file.name);
  const kinds = rules.kinds.map((kind) => KIND_CONFIG[kind]);
  const validExtension = kinds.some((kind) =>
    kind.extensions.includes(extension),
  );
  const validMime =
    !file.type || kinds.some((kind) => kind.mimeTypes.includes(file.type));

  if (!file.name.trim()) return { ok: false, message: "The file has no name." };

  if (file.size === 0) {
    return { ok: false, message: `"${file.name}" is empty.` };
  }

  if (!validExtension || !validMime) {
    return {
      ok: false,
      message: `"${file.name}" isn't supported. Choose a ${formatList(
        kinds.map((kind) => kind.label),
      )} file.`,
    };
  }

  if (file.size > rules.maxFileSize) {
    return {
      ok: false,
      message: `"${file.name}" is larger than ${formatBytes(rules.maxFileSize)}.`,
    };
  }

  if (rules.maxFiles && existing.length >= rules.maxFiles) {
    return {
      ok: false,
      message: `You can attach up to ${rules.maxFiles} files.`,
    };
  }

  const normalizedName = file.name.trim().toLocaleLowerCase();
  if (
    existing.some(
      (item) => item.name.trim().toLocaleLowerCase() === normalizedName,
    )
  ) {
    return { ok: false, message: `"${file.name}" is already attached.` };
  }

  const totalSize =
    existing.reduce((sum, item) => sum + item.size, 0) + file.size;
  if (rules.maxTotalSize && totalSize > rules.maxTotalSize) {
    return {
      ok: false,
      message: `Attachments can't exceed ${formatBytes(rules.maxTotalSize)} in total.`,
    };
  }

  return { ok: true };
};

export const createUploadId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `upl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const simulateUpload = (
  file: File,
  {
    onProgress,
    signal,
  }: { onProgress: (percent: number) => void; signal: AbortSignal },
  uploadedBy?: string,
): Promise<UploadedFile> =>
  new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Upload cancelled", "AbortError"));
      return;
    }

    let percent = 0;
    const step = Math.max(8, Math.round(40 / Math.max(1, file.size / MB)));

    const timer = window.setInterval(() => {
      percent = Math.min(100, percent + step);
      onProgress(percent);

      if (percent >= 100) {
        window.clearInterval(timer);
        signal.removeEventListener("abort", onAbort);
        resolve({
          id: createUploadId(),
          name: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          uploadedAt: new Date().toISOString(),
          uploadedBy,
          file,
        });
      }
    }, 120);

    const onAbort = () => {
      window.clearInterval(timer);
      reject(new DOMException("Upload cancelled", "AbortError"));
    };

    signal.addEventListener("abort", onAbort, { once: true });
  });

export const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";
