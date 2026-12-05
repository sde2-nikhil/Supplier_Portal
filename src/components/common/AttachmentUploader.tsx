import AttachmentList from "@/components/common/AttachmentList";
import { CloseIcon, UploadIcon } from "@/components/ui/icons";
import type { UploadFn, UploadRules, UploadedFile } from "@/types/upload.types";
import { cn } from "@/utils/cn";
import { downloadFile } from "@/utils/download.utils";
import {
  buildUploadAccept,
  createUploadId,
  describeUploadRules,
  isAbortError,
  validateUploadFile,
} from "@/utils/upload.utils";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FC,
} from "react";

interface PendingUpload {
  id: string;
  name: string;
  size: number;
  progress: number;
  controller: AbortController;
}

interface AttachmentUploaderProps {
  label: string;
  value: readonly UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  upload: UploadFn;
  rules: UploadRules;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onDownload?: (file: UploadedFile) => boolean | void;
  className?: string;
}

const AttachmentUploader: FC<AttachmentUploaderProps> = ({
  label,
  value,
  onChange,
  upload,
  rules,
  disabled = false,
  onBusyChange,
  onDownload,
  className,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const busy = pending.length > 0;
  const limitReached =
    rules.maxFiles !== undefined &&
    value.length + pending.length >= rules.maxFiles;
  const inactive = disabled || limitReached;

  useEffect(() => onBusyChange?.(busy), [busy, onBusyChange]);

  const pendingRef = useRef(pending);
  useLayoutEffect(() => {
    valueRef.current = value;
    pendingRef.current = pending;
  });
  useEffect(
    () => () => pendingRef.current.forEach((item) => item.controller.abort()),
    [],
  );

  const startUploads = (files: File[]) => {
    if (disabled || files.length === 0) return;

    const nextErrors: string[] = [];
    const accepted: File[] = [];
    const taken = [...valueRef.current, ...pendingRef.current];

    for (const file of files) {
      const result = validateUploadFile(file, rules, [...taken, ...accepted]);
      if (result.ok) accepted.push(file);
      else nextErrors.push(result.message);
    }

    setErrors(nextErrors);

    for (const file of accepted) {
      const item: PendingUpload = {
        id: createUploadId(),
        name: file.name,
        size: file.size,
        progress: 0,
        controller: new AbortController(),
      };

      setPending((current) => [...current, item]);

      upload(file, {
        signal: item.controller.signal,
        onProgress: (progress) =>
          setPending((current) =>
            current.map((entry) =>
              entry.id === item.id ? { ...entry, progress } : entry,
            ),
          ),
      })
        .then((uploaded) => {
          if (item.controller.signal.aborted) return;
          onChange([...valueRef.current, uploaded]);
        })
        .catch((error: unknown) => {
          if (isAbortError(error)) return;
          setErrors((current) => [
            ...current,
            `"${file.name}" couldn't be uploaded. ${error instanceof Error ? error.message : "Try again."}`,
          ]);
        })
        .finally(() =>
          setPending((current) =>
            current.filter((entry) => entry.id !== item.id),
          ),
        );
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    startUploads(Array.from(event.currentTarget.files ?? []));
    event.currentTarget.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (inactive) return;
    startUploads(Array.from(event.dataTransfer.files));
  };

  const cancel = (item: PendingUpload) => {
    item.controller.abort();
    setPending((current) => current.filter((entry) => entry.id !== item.id));
  };

  const hintId = `${inputId}-hint`;

  return (
    <div className={cn("space-y-3", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!inactive) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative rounded-xl border-2 border-dashed px-4 py-6 text-center transition-[border-color,background-color,transform] duration-200",
          dragging
            ? "scale-[1.01] border-primary bg-hover"
            : "border-border bg-surface",
          inactive ? "opacity-60" : "hover:border-muted-text",
        )}
      >
        <span className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-hover">
          <UploadIcon className="size-5 text-secondary-text" />
        </span>
        <label
          htmlFor={inputId}
          className={cn(
            "block text-sm font-medium text-foreground",
            !inactive && "cursor-pointer",
          )}
        >
          {label}
          <span className="block text-sm font-normal text-secondary-text">
            {limitReached
              ? "File limit reached"
              : "Drag & drop or click to browse"}
          </span>
        </label>
        <p id={hintId} className="mt-1 text-xs text-secondary-text">
          {describeUploadRules(rules)}
        </p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={(rules.maxFiles ?? 1) > 1}
          accept={buildUploadAccept(rules.kinds)}
          disabled={inactive}
          onChange={handleInput}
          aria-describedby={hintId}
          className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-xs text-danger">
          {errors.map((message, index) => (
            <li key={`${message}-${index}`}>{message}</li>
          ))}
        </ul>
      )}

      {pending.length > 0 && (
        <ul className="space-y-2" aria-label="Uploading files">
          {pending.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-border px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <p className="min-w-0 flex-1 truncate text-sm">{item.name}</p>
                <span className="text-xs tabular-nums text-secondary-text">
                  {item.progress}%
                </span>
                <button
                  type="button"
                  onClick={() => cancel(item)}
                  aria-label={`Cancel upload of ${item.name}`}
                  className="inline-flex size-8 items-center justify-center rounded-md text-secondary-text hover:bg-hover hover:text-foreground"
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>
              <div
                role="progressbar"
                aria-valuenow={item.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Uploading ${item.name}`}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-hover"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-150"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <AttachmentList
        files={value}
        disabled={disabled}
        emptyText=""
        onDownload={
          onDownload ??
          ((file) => (file.file ? downloadFile(file.file) : false))
        }
        onRemove={
          disabled
            ? undefined
            : (file) => onChange(value.filter((item) => item.id !== file.id))
        }
      />
    </div>
  );
};

export default AttachmentUploader;
