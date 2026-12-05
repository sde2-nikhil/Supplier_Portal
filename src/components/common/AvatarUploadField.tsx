import Avatar, { type AvatarSize } from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { CameraIcon, SpinnerIcon, TrashIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import {
  buildAccept,
  DEFAULT_IMAGE_TYPES,
  formatBytes,
  formatTypes,
  MB,
  validateImageFile,
} from "@/utils/file.utils";
import { toSquareDataUrl } from "@/utils/image.utils";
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

interface AvatarUploadFieldProps {
  name: string;
  src: string | null;
  onSave: (dataUrl: string) => boolean | void | Promise<boolean | void>;
  onRemove?: () => void;
  label?: string;
  shape?: "circle" | "rounded";
  size?: Extract<AvatarSize, "lg" | "xl">;
  layout?: "inline" | "stacked";
  hint?: string;
  maxSize?: number;
  minDimension?: number;
  outputSize?: number;
  types?: readonly string[];
  disabled?: boolean;
  className?: string;
  frameClassName?: string;
}

const SHAPES = {
  circle: "rounded-full",
  rounded: "rounded-2xl",
} as const;

const AvatarUploadField: FC<AvatarUploadFieldProps> = ({
  name,
  src,
  onSave,
  onRemove,
  label = "Profile photo",
  shape = "circle",
  size = "xl",
  layout = "inline",
  hint,
  maxSize = 5 * MB,
  minDimension = 64,
  outputSize = 256,
  types = DEFAULT_IMAGE_TYPES,
  disabled = false,
  className,
  frameClassName,
}) => {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const inputRef = useRef<HTMLInputElement>(null);
  const run = useRef(0);

  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  const typeKey = types.join(",");
  const accept = useMemo(() => buildAccept(typeKey.split(",")), [typeKey]);
  const locked = disabled || busy;
  const hintText =
    hint ??
    `${formatTypes(types)} · up to ${formatBytes(maxSize)} · square images look best`;

  const pick = async (file: File | undefined) => {
    if (!file || locked) return;

    const current = ++run.current;
    setBusy(true);
    setError("");
    setStatus("");

    try {
      const result = await validateImageFile(file, {
        maxSize,
        types,
        minWidth: minDimension,
        minHeight: minDimension,
      });
      if (current !== run.current) return;
      if (!result.ok) throw new Error(result.message);

      const dataUrl = await toSquareDataUrl(file, { size: outputSize });
      if (current !== run.current) return;

      const saved = await onSave(dataUrl);
      if (current !== run.current) return;

      setStatus(
        saved === false
          ? `${label} updated for this session only — browser storage is full or blocked.`
          : `${label} updated.`,
      );
    } catch (caught) {
      if (current !== run.current) return;
      setError(
        caught instanceof Error
          ? caught.message
          : "The image could not be used.",
      );
    } finally {
      if (current === run.current) setBusy(false);
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = ""; // allow re-picking the same file
    void pick(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    void pick(event.dataTransfer.files?.[0]);
  };

  const handleRemove = () => {
    run.current++;
    setBusy(false);
    setError("");
    onRemove?.();
    setStatus(`${label} removed.`);
  };

  const openPicker = () => inputRef.current?.click();

  const avatar = (
    <div className={cn("relative shrink-0", frameClassName)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        disabled={locked}
        onChange={handleInput}
        aria-describedby={messageId}
        className="peer sr-only"
      />
      <label
        htmlFor={inputId}
        aria-label={`${src ? "Change" : "Upload"} ${label.toLowerCase()} for ${name}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!locked) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "group relative block cursor-pointer",
          SHAPES[shape],
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-foreground",
          locked && "cursor-not-allowed",
        )}
      >
        <Avatar
          name={name}
          src={src}
          size={size}
          className={cn(
            SHAPES[shape],
            "transition-[transform,box-shadow] duration-300",
            dragging && "scale-105 shadow-lg",
          )}
        />

        {/* Hover / drag overlay */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 text-xs font-medium text-white opacity-0 transition-opacity duration-200",
            SHAPES[shape],
            !locked && "group-hover:opacity-100",
            (dragging || busy) && "opacity-100",
          )}
        >
          {busy ? (
            <SpinnerIcon className="size-6 motion-safe:animate-spin" />
          ) : (
            <>
              <CameraIcon className="size-5" />
              {dragging ? "Drop image" : src ? "Change" : "Upload"}
            </>
          )}
        </span>

        <span
          aria-hidden="true"
          className={cn(
            "absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-surface bg-primary text-primary-foreground shadow-md transition-transform duration-200 group-hover:scale-110",
            busy && "opacity-0",
          )}
        >
          <CameraIcon className="size-4" />
        </span>
      </label>
    </div>
  );

  const message = (
    <p
      id={messageId}
      role={error ? "alert" : "status"}
      className={cn(
        "text-xs",
        error
          ? "text-danger"
          : status
            ? "text-success-foreground"
            : "text-secondary-text",
        (error || status) && "motion-safe:animate-fade-in",
      )}
    >
      {error || status || hintText}
    </p>
  );

  if (layout === "stacked") {
    return (
      <div className={cn("flex flex-col items-start gap-2", className)}>
        {avatar}
        <div className="flex items-center gap-3 text-xs font-medium">
          <button
            type="button"
            onClick={openPicker}
            disabled={locked}
            className="text-foreground underline-offset-4 hover:underline disabled:opacity-50"
          >
            {src ? "Change" : "Upload"} {label.toLowerCase()}
          </button>
          {src && onRemove && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="text-secondary-text underline-offset-4 hover:text-danger hover:underline disabled:opacity-50"
            >
              Remove
            </button>
          )}
        </div>
        {(error || status) && message}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-4 min-[26rem]:flex-row min-[26rem]:items-center min-[26rem]:gap-5",
        className,
      )}
    >
      {avatar}
      <div className="min-w-0 space-y-2">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {message}
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            variant="secondary"
            onClick={openPicker}
            disabled={locked}
            loading={busy}
            className="h-9 px-3"
          >
            {!busy && <CameraIcon className="size-4" />}
            {src ? "Change" : "Upload"}
          </Button>
          {src && onRemove && (
            <Button
              variant="ghost"
              onClick={handleRemove}
              disabled={disabled}
              className="h-9 px-3"
            >
              <TrashIcon className="size-4" />
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvatarUploadField;
