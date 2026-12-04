import type {
  ImageErrorCode,
  ImageRules,
  ImageValidation,
} from "@/types/file.utils.types";

export const KB = 1024;
export const MB = 1024 * KB;

export const IMAGE_TYPE_LABELS: Record<string, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WebP",
  "image/gif": "GIF",
};

const EXTENSIONS: Record<string, string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
};

export const DEFAULT_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const formatBytes = (bytes: number): string =>
  bytes >= MB
    ? `${Number((bytes / MB).toFixed(1))} MB`
    : `${Math.max(Math.round(bytes / KB), 1)} KB`;

export const formatList = (items: string[]): string =>
  items.length <= 2
    ? items.join(" or ")
    : `${items.slice(0, -1).join(", ")}, or ${items[items.length - 1]}`;

export const formatTypes = (types: readonly string[]): string =>
  formatList(types.map((t) => IMAGE_TYPE_LABELS[t] ?? t));

export const buildAccept = (types: readonly string[]): string =>
  types.flatMap((t) => [...(EXTENSIONS[t] ?? []), t]).join(",");

const mimeFromName = (name: string): string | null => {
  const lower = name.toLowerCase();
  for (const [mime, exts] of Object.entries(EXTENSIONS)) {
    if (exts.some((ext) => lower.endsWith(ext))) return mime;
  }
  return null;
};

export const detectMime = (file: File): string | null =>
  file.type || mimeFromName(file.name);

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((value, i) => bytes[offset + i] === value);

const matchesSignature = async (file: File, mime: string): Promise<boolean> => {
  try {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    switch (mime) {
      case "image/png":
        return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]);
      case "image/jpeg":
        return startsWith(bytes, [0xff, 0xd8, 0xff]);
      case "image/webp": // RIFF....WEBP
        return (
          startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
          startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
        );
      case "image/gif":
        return startsWith(bytes, [0x47, 0x49, 0x46, 0x38]);
      default:
        return true;
    }
  } catch {
    return false;
  }
};

export const loadImageSize = (
  file: File,
): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });

const fail = (code: ImageErrorCode, message: string): ImageValidation => ({
  ok: false,
  code,
  message,
});

export const validateImageFile = async (
  file: File,
  {
    maxSize,
    types = DEFAULT_IMAGE_TYPES,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
  }: ImageRules,
): Promise<ImageValidation> => {
  if (file.size === 0) return fail("empty", "The selected image is empty.");

  const mime = detectMime(file);
  if (!mime || !types.includes(mime)) {
    return fail("type", `Choose a ${formatTypes(types)} image.`);
  }

  if (file.size > maxSize) {
    return fail(
      "size",
      `Choose an image smaller than ${formatBytes(maxSize)}.`,
    );
  }

  if (!(await matchesSignature(file, mime))) {
    return fail("corrupt", "This file isn't a valid image.");
  }

  const needsSize = [minWidth, minHeight, maxWidth, maxHeight].some(
    (v) => v !== undefined,
  );

  let size: { width: number; height: number };
  try {
    size = await loadImageSize(file); // also proves the image decodes
  } catch {
    return fail("corrupt", "This file isn't a valid image.");
  }

  if (needsSize) {
    const { width, height } = size;
    if (
      (minWidth && width < minWidth) ||
      (minHeight && height < minHeight) ||
      (maxWidth && width > maxWidth) ||
      (maxHeight && height > maxHeight)
    ) {
      const parts: string[] = [];
      if (minWidth || minHeight)
        parts.push(`at least ${minWidth ?? 1}×${minHeight ?? 1}px`);
      if (maxWidth || maxHeight)
        parts.push(`at most ${maxWidth ?? "any"}×${maxHeight ?? "any"}px`);
      return fail(
        "dimensions",
        `Image must be ${parts.join(" and ")} (yours is ${width}×${height}px).`,
      );
    }
  }

  return { ok: true };
};
