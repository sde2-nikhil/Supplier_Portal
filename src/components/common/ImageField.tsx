import { CloseIcon } from "@/components/ui/icons";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import type { ImageValidation } from "@/types/file.utils.types";
import { cn } from "@/utils/cn";
import {
  buildAccept,
  DEFAULT_IMAGE_TYPES,
  formatBytes,
  formatTypes,
  MB,
  validateImageFile,
} from "@/utils/file.utils";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FC,
} from "react";

interface ImageFieldProps {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  currentName?: string | null;
  maxSize?: number;
  types?: readonly string[];
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  hint?: string;
  error?: string | null;
  currentUrl?: string | null;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  onReject?: (result: Extract<ImageValidation, { ok: false }>) => void;
  className?: string;
  previewClassName?: string;
}

const ImageField: FC<ImageFieldProps> = ({
  label,
  value,
  onChange,
  currentName,
  maxSize = 2 * MB,
  types = DEFAULT_IMAGE_TYPES,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
  hint,
  error: externalError,
  currentUrl,
  name,
  required,
  disabled = false,
  onReject,
  className,
  previewClassName,
}) => {
  const id = useId();
  const [localError, setLocalError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const previewUrl = useObjectUrl(value);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  const typeKey = types.join(",");
  const rules = useMemo(
    () => ({
      maxSize,
      types: typeKey.split(","),
      minWidth,
      minHeight,
      maxWidth,
      maxHeight,
    }),
    [maxSize, typeKey, minWidth, minHeight, maxWidth, maxHeight],
  );

  const accept = useMemo(() => buildAccept(rules.types), [rules.types]);
  const error = externalError || localError;
  const shownUrl = previewUrl ?? currentUrl ?? null;
  const busy = disabled || checking;

  const pick = async (file: File | undefined) => {
    if (!file || busy) return;

    const current = ++run.current;
    setChecking(true);

    const result = await validateImageFile(file, rules);
    if (current !== run.current) return;

    setChecking(false);

    if (!result.ok) {
      setLocalError(result.message);
      onReject?.(result);
      return;
    }

    setLocalError("");
    onChange(file);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    void pick(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    void pick(event.dataTransfer.files?.[0]);
  };

  const hintText =
    hint ?? `${formatTypes(rules.types)} · maximum ${formatBytes(maxSize)}`;

  return (
    <div className={cn("min-w-0", className)}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-danger">
            *
          </span>
        )}
      </span>

      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={required && !value && !currentUrl && !currentName}
        disabled={busy}
        onChange={handleInput}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        className="peer sr-only"
      />

      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-input px-4 py-5 text-center text-sm transition-colors",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground",
          error ? "border-danger" : "border-border hover:border-muted-text",
          dragging && "border-foreground bg-hover",
          busy && "cursor-not-allowed opacity-60",
        )}
      >
        <span className="font-medium text-foreground">
          {checking
            ? "Checking image…"
            : value || currentUrl || currentName
              ? "Replace image"
              : "Choose an image"}
        </span>
        <span className="text-xs text-secondary-text">
          or drag and drop it here
        </span>
      </label>

      <p id={`${id}-hint`} className="mt-1 text-xs text-secondary-text">
        {hintText}
      </p>

      {!value && !currentUrl && currentName && (
        <p className="mt-2 truncate text-xs text-secondary-text">
          Saved: {currentName}
        </p>
      )}

      {shownUrl && (
        <div className="mt-3 flex items-start gap-3">
          <img
            src={shownUrl}
            alt={`${label} preview`}
            className={cn(
              "max-h-36 max-w-full min-w-0 rounded-lg border border-border object-contain",
              previewClassName,
            )}
          />

          {value && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                onChange(null);
                setLocalError("");
              }}
              aria-label={`Remove ${value.name}`}
              title={`Remove ${value.name}`}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground hover-invert disabled:opacity-50"
            >
              <CloseIcon className="size-4" />
            </button>
          )}
        </div>
      )}

      {value && (
        <p className="mt-1 truncate text-xs text-secondary-text">
          {value.name} · {formatBytes(value.size)}
        </p>
      )}

      <p
        id={`${id}-error`}
        role="alert"
        className={cn("mt-1 text-xs text-danger", !error && "hidden")}
      >
        {error}
      </p>
    </div>
  );
};

export default ImageField;
