import { toast } from "@/context/toast/toast.store";

const CONTROL_MULTILINE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const CONTROL_SINGLE_LINE = /[\u0000-\u001F\u007F]/g;
const INVISIBLE = new RegExp(
  "[\\u200B\\u202A-\\u202E\\u2066-\\u2069\\uFEFF]",
  "g",
);
const ENCODED_ANGLE = /&(?:lt|gt|#0*(?:60|62)|#x0*(?:3c|3e));?/gi;
const HTML_COMMENT = /<!--[\s\S]*?(?:-->|$)/g;
const DANGEROUS_BLOCK =
  /<(script|style|iframe|frame|object|embed|noscript|template|svg|math|xmp|textarea|title)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const HTML_TAG = /<\/?[a-z!?][^<>]*>/gi;
const HAS_TAG = /<\/?[a-z!?][^<>]*>|<!--/i;
const UNCLOSED_DANGEROUS_TAG =
  /<\/?(script|iframe|frame|object|embed|svg|math|img|image|style|link|meta|base|form|input|video|audio|source|body|html|details|marquee)\b[^>]*$/i;
const UNCLOSED_TAG_WITH_ATTRS =
  /<\/?[a-z][a-z0-9-]*\s+[a-z_:@][\w:.-]*\s*=[^<>]*$/i;
const SCRIPT_PROTOCOL =
  /(?:j\s*a\s*v\s*a|v\s*b|l\s*i\s*v\s*e)\s*s\s*c\s*r\s*i\s*p\s*t\s*:/gi;
const DATA_HTML =
  /data\s*:\s*(?:text\/html|application\/(?:xhtml\+xml|javascript)|image\/svg\+xml)[^,\s]*,?/gi;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const RELATIVE_URL = /^(?:\/(?![/\\])|\.{1,2}\/|#|\?)/;
const SAFE_DATA_IMAGE =
  /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp);base64,[a-z0-9+/=\s]+$/i;

const MAX_PASSES = 5;

export const SAFE_LINK_PROTOCOLS = [
  "http:",
  "https:",
  "mailto:",
  "tel:",
] as const;
export const WEB_PROTOCOLS = ["http:", "https:"] as const;

const takeCodePoints = (value: string, max: number) => {
  if (value.length <= max) return value;
  return Array.from(value).slice(0, max).join("");
};

const untilStable = (value: string, fn: (v: string) => string) => {
  let out = value;
  for (let i = 0; i < MAX_PASSES; i++) {
    const next = fn(out);
    if (next === out) return out;
    out = next;
  }
  return fn(out);
};

export const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("`", "&#96;");

export const containsHtml = (value: string | null | undefined): boolean => {
  if (!value) return false;
  const decoded = value.replace(ENCODED_ANGLE, (m) =>
    /lt|60|3c/i.test(m) ? "<" : ">",
  );
  return HAS_TAG.test(decoded) || UNCLOSED_TAG_WITH_ATTRS.test(decoded);
};

export const containsScript = (value: string | null | undefined): boolean => {
  if (!value) return false;
  SCRIPT_PROTOCOL.lastIndex = 0;
  DATA_HTML.lastIndex = 0;
  return (
    SCRIPT_PROTOCOL.test(value) || DATA_HTML.test(value) || containsHtml(value)
  );
};

export const stripHtml = (value: string): string => {
  if (!containsHtml(value)) return value;
  const decoded = value.replace(ENCODED_ANGLE, (m) =>
    /lt|60|3c/i.test(m) ? "<" : ">",
  );
  return untilStable(decoded, (v) =>
    v
      .replace(HTML_COMMENT, "")
      .replace(DANGEROUS_BLOCK, "")
      .replace(HTML_TAG, "")
      .replace(UNCLOSED_TAG_WITH_ATTRS, ""),
  ).trimEnd();
};

export const stripScriptProtocols = (value: string): string =>
  untilStable(value, (v) =>
    v.replace(SCRIPT_PROTOCOL, "").replace(DATA_HTML, ""),
  );

export interface SanitizeInputOptions {
  multiline?: boolean;
}

export const sanitizeInput = (
  value: string | null | undefined,
  { multiline = false }: SanitizeInputOptions = {},
): string => {
  if (!value) return "";
  const control = multiline ? CONTROL_MULTILINE : CONTROL_SINGLE_LINE;
  return untilStable(value, (v) =>
    stripScriptProtocols(
      stripHtml(v.replace(control, "").replace(INVISIBLE, "")),
    ),
  );
};

export interface SanitizeTextOptions extends SanitizeInputOptions {
  maxLength?: number;
}

export const sanitizeText = (
  value: string | null | undefined,
  { multiline = false, maxLength }: SanitizeTextOptions = {},
): string => {
  let out = sanitizeInput(value, { multiline }).replace(
    UNCLOSED_DANGEROUS_TAG,
    "",
  );

  out = multiline
    ? out
        .replace(/\r\n?/g, "\n")
        .replace(/[ \t]+$/gm, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : out.replace(/\s+/g, " ").trim();

  return maxLength !== undefined ? takeCodePoints(out, maxLength) : out;
};

export const sanitizeSearchQuery = (
  value: string | null | undefined,
  maxLength = 100,
): string => sanitizeText(value, { maxLength }).replace(/[<>`]/g, "").trim();

export const sanitizeId = (
  value: string | null | undefined,
  maxLength = 64,
): string => {
  const trimmed = (value ?? "").trim();
  return trimmed.length <= maxLength && ID_PATTERN.test(trimmed) ? trimmed : "";
};

export const sanitizeParam = <T extends string>(
  value: string | null | undefined,
  allowed: readonly T[],
): T | null =>
  (allowed as readonly string[]).includes(value ?? "") ? (value as T) : null;

export interface SanitizeUrlOptions {
  protocols?: readonly string[];
  allowRelative?: boolean;
}

export const sanitizeUrl = (
  value: string | null | undefined,
  {
    protocols = SAFE_LINK_PROTOCOLS,
    allowRelative = true,
  }: SanitizeUrlOptions = {},
): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value
    .replace(CONTROL_SINGLE_LINE, "")
    .replace(INVISIBLE, "")
    .trim();
  if (!trimmed) return undefined;

  if (RELATIVE_URL.test(trimmed)) return allowRelative ? trimmed : undefined;

  try {
    const url = new URL(trimmed);
    return protocols.includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
};

export const sanitizeWebUrl = (
  value: string | null | undefined,
): string | undefined => {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return undefined;
  const withScheme = HAS_SCHEME.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, "")}`;
  return sanitizeUrl(withScheme, {
    protocols: WEB_PROTOCOLS,
    allowRelative: false,
  });
};

export const sanitizeImageSrc = (
  value: string | null | undefined,
): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (SAFE_DATA_IMAGE.test(trimmed)) return trimmed;
  return sanitizeUrl(trimmed, { protocols: ["http:", "https:", "blob:"] });
};

export const isValidEmail = (value: string | null | undefined): boolean =>
  EMAIL_PATTERN.test((value ?? "").trim());

export const toMailtoHref = (
  email: string | null | undefined,
): string | undefined => {
  const trimmed = (email ?? "").trim();
  if (!isValidEmail(trimmed)) return undefined;
  return `mailto:${encodeURIComponent(trimmed).replace(/%40/g, "@")}`;
};

export const toTelHref = (
  phone: string | null | undefined,
): string | undefined => {
  const digits = (phone ?? "").replace(/[^\d+*#]/g, "");
  return /\d{3,}/.test(digits) ? `tel:${digits}` : undefined;
};

const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export interface SanitizePayloadOptions {
  skipKeys?: readonly string[];
}

export const sanitizePayload = <T>(
  data: T,
  { skipKeys = [] }: SanitizePayloadOptions = {},
): T => {
  const skip = new Set(skipKeys);
  const seen = new WeakMap<object, unknown>();

  const walk = (value: unknown, depth: number): unknown => {
    if (typeof value === "string")
      return sanitizeText(value, { multiline: true });
    if (depth > 32 || value === null || typeof value !== "object") return value;
    if (seen.has(value)) return seen.get(value);

    if (Array.isArray(value)) {
      const out: unknown[] = [];
      seen.set(value, out);
      value.forEach((item) => out.push(walk(item, depth + 1)));
      return out;
    }

    if (!isPlainObject(value)) return value;

    const out: Record<string, unknown> = {};
    seen.set(value, out);
    for (const [key, item] of Object.entries(value)) {
      if (BLOCKED_KEYS.has(key)) continue;
      out[key] = skip.has(key) ? item : walk(item, depth + 1);
    }
    return out;
  };

  return walk(data, 0) as T;
};

type TextControl = HTMLInputElement | HTMLTextAreaElement;

const TEXT_INPUT_TYPES = new Set(["", "text", "search", "email", "url", "tel"]);

export const isSanitizableInput = (type: string | undefined): boolean =>
  TEXT_INPUT_TYPES.has((type ?? "").toLowerCase());

const UNSAFE_INPUT_TOAST_ID = "unsafe-input";

export const notifyUnsafeInput = (
  description = "We removed it from this field. Please enter plain text.",
) =>
  toast.warning("HTML and code aren't allowed", {
    id: UNSAFE_INPUT_TOAST_ID,
    description,
  });

const CODE_LIKE = /[{}<>`\\]|=>|\$\{/;

export const containsCode = (value: string | null | undefined): boolean =>
  !!value && CODE_LIKE.test(value);

export interface SanitizeFieldOptions extends SanitizeInputOptions {
  notify?: boolean;
}

export const sanitizeFieldValue = (
  el: TextControl,
  { notify = true, ...options }: SanitizeFieldOptions = {},
): string => {
  const raw = el.value;
  const clean = sanitizeInput(raw, options);
  if (clean === raw) return raw;

  let caret: number | null = null;
  try {
    caret = el.selectionStart;
  } catch {
    /* email / number inputs have no selection API */
  }
  el.value = clean;
  if (caret !== null) {
    const next = Math.max(
      0,
      Math.min(clean.length, caret - (raw.length - clean.length)),
    );
    try {
      el.setSelectionRange(next, next);
    } catch {
      /* ignore */
    }
  }

  if (notify && containsScript(raw)) notifyUnsafeInput();

  return clean;
};
