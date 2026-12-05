import type { CsvCell, CsvRow } from "@/types/download.utils.types";

const UTF8_BOM = "\uFEFF";
const FORMULA_PREFIX = /^[\t\r ]*[=+\-@]/;
const MAX_FILE_NAME_LENGTH = 120;

export const sanitizeFileName = (
  name: string,
  fallback = "download",
): string => {
  const clean = name
    .normalize("NFKC")
    // eslint-disable-next-line no-control-regex
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, MAX_FILE_NAME_LENGTH);

  return clean || fallback;
};

export const buildDatedFileName = (
  baseName: string,
  extension: string,
  date: Date = new Date(),
): string => {
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return `${sanitizeFileName(baseName)}-${day}.${extension.replace(/^\./, "")}`;
};

export const escapeCsvCell = (value: CsvCell): string => {
  if (value === null || value === undefined) return '""';

  let text =
    value instanceof Date
      ? Number.isNaN(value.getTime())
        ? ""
        : value.toISOString()
      : String(value);

  if (typeof value === "string" && FORMULA_PREFIX.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
};

export const toCsv = (rows: readonly CsvRow[]): string =>
  rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");

export const downloadBlob = (blob: Blob, fileName: string): boolean => {
  if (
    typeof document === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return false;
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = sanitizeFileName(fileName);
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);

  try {
    anchor.click();
    return true;
  } catch {
    return false;
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }
};

export const downloadTextFile = (
  content: string,
  fileName: string,
  mimeType = "text/plain",
): boolean =>
  downloadBlob(
    new Blob([content], { type: `${mimeType};charset=utf-8` }),
    fileName,
  );

export const downloadCsv = (
  rows: readonly CsvRow[],
  fileName: string,
): boolean =>
  downloadBlob(
    new Blob([UTF8_BOM, toCsv(rows)], { type: "text/csv;charset=utf-8" }),
    fileName.toLowerCase().endsWith(".csv") ? fileName : `${fileName}.csv`,
  );

export const downloadJson = (data: unknown, fileName: string): boolean =>
  downloadTextFile(JSON.stringify(data, null, 2), fileName, "application/json");

export const downloadFile = (file: File | Blob, fileName?: string): boolean =>
  downloadBlob(
    file,
    fileName ?? (file instanceof File ? file.name : "download"),
  );

export const buildTextDocument = (
  title: string,
  sections: readonly {
    heading?: string;
    rows: readonly (readonly [label: string, value: CsvCell])[];
  }[],
): string => {
  const lines: string[] = [title, "=".repeat(Math.min(title.length, 60)), ""];

  for (const section of sections) {
    if (section.heading) {
      lines.push(
        section.heading,
        "-".repeat(Math.min(section.heading.length, 60)),
      );
    }

    for (const [label, value] of section.rows) {
      const text =
        value === null || value === undefined || String(value).trim() === ""
          ? "—"
          : String(value);
      lines.push(`${label}: ${text}`);
    }

    lines.push("");
  }

  lines.push(`Generated: ${new Date().toLocaleString("en-IN")}`);
  return lines.join("\r\n");
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll(/'/g, "&#39;");

export const printTextDocument = (title: string, content: string): boolean => {
  if (typeof document === "undefined") return false;

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;opacity:0";

  const remove = () => frame.isConnected && frame.remove();

  frame.addEventListener(
    "load",
    () => {
      const win = frame.contentWindow;
      if (!win) {
        remove();
        return;
      }

      win.addEventListener("afterprint", () => window.setTimeout(remove, 500), {
        once: true,
      });
      win.focus();
      win.print();
      window.setTimeout(remove, 60_000);
    },
    { once: true },
  );

  frame.srcdoc =
    `<!doctype html><html><head><meta charset="utf-8">` +
    `<title>${escapeHtml(title)}</title>` +
    `<style>body{font:14px/1.6 system-ui,sans-serif;padding:32px;color:#111}` +
    `pre{white-space:pre-wrap;font:inherit}</style></head>` +
    `<body><pre>${escapeHtml(content)}</pre></body></html>`;

  document.body.appendChild(frame);
  return true;
};
