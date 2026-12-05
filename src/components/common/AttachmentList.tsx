import DownloadButton from "@/components/common/DownloadButton";
import { DocumentIcon, TrashIcon } from "@/components/ui/icons";
import type { UploadedFile } from "@/types/upload.types";
import { cn } from "@/utils/cn";
import { formatBytes } from "@/utils/file.utils";
import { formatDate } from "@/utils/format.utils";
import { getFileExtension } from "@/utils/upload.utils";
import { type FC } from "react";

interface AttachmentListProps {
  files: readonly UploadedFile[];
  onDownload?: (file: UploadedFile) => boolean | void;
  onRemove?: (file: UploadedFile) => void;
  disabled?: boolean;
  emptyText?: string;
  className?: string;
}

const AttachmentList: FC<AttachmentListProps> = ({
  files,
  onDownload,
  onRemove,
  disabled = false,
  emptyText = "No documents attached.",
  className,
}) => {
  if (files.length === 0) {
    return emptyText ? (
      <p className={cn("text-sm text-secondary-text", className)}>
        {emptyText}
      </p>
    ) : null;
  }

  return (
    <ul className={cn("space-y-2", className)}>
      {files.map((file) => (
        <li
          key={file.id}
          className="flex animate-fade-in items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-hover text-[10px] font-bold uppercase text-secondary-text">
            {getFileExtension(file.name).slice(0, 4) || (
              <DocumentIcon className="size-4" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p
              className="truncate text-sm font-medium text-foreground"
              title={file.name}
            >
              {file.name}
            </p>
            <p className="text-xs text-secondary-text">
              {formatBytes(file.size)}
              {file.uploadedBy ? ` · ${file.uploadedBy}` : ""}
              {file.uploadedAt ? ` · ${formatDate(file.uploadedAt)}` : ""}
            </p>
          </div>

          {onDownload && (
            <DownloadButton
              iconOnly
              label={`Download ${file.name}`}
              onDownload={() => onDownload(file)}
            />
          )}

          {onRemove && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRemove(file)}
              aria-label={`Remove ${file.name}`}
              title="Remove"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-danger-surface hover:text-danger disabled:pointer-events-none disabled:opacity-40"
            >
              <TrashIcon className="size-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export default AttachmentList;
