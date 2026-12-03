export const normalize = (value: string) => value.trim().toLocaleLowerCase();

export const statusLabel = (status: string) =>
  status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const statusTone = (
  status: string,
): "success" | "warning" | "danger" | "info" => {
  if (status === "approved") return "success";
  if (status === "rejected" || status === "changes_requested") return "danger";
  if (status === "under_review") return "warning";
  return "info";
};

export const csvCell = (value: unknown) => {
  let text = String(value ?? "");
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export const downloadCsv = (rows: readonly (readonly unknown[])[]) => {
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "brand-report.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
