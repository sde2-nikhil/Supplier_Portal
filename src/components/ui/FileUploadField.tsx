import { UploadIcon } from "@/components/ui/icons";
import { allowedExtensions, allowedMimeTypes } from "@/constants/file";
import { cn } from "@/utils/cn";
import { useId, useRef, useState, type ChangeEvent, type FC } from "react";

interface FileUploadFieldProps {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  containerClassName?: string;
}

const FileUploadField: FC<FileUploadFieldProps> = ({
  label,
  value,
  onChange,
  disabled = false,
  containerClassName,
}) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const validExtension = allowedExtensions.has(extension);
    const validMimeType = !file.type || allowedMimeTypes.has(file.type);

    if (file.size === 0) {
      setError("The selected file is empty.");
      onChange(null);
      event.currentTarget.value = "";
      return;
    }

    if (!validExtension || !validMimeType) {
      setError("Choose a PDF, PNG, or JPG file.");
      onChange(null);
      event.currentTarget.value = "";
      return;
    }

    setError("");
    onChange(file);
  };

  const clearFile = () => {
    onChange(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border bg-surface px-4 py-4 text-center sm:py-5",
        containerClassName,
      )}
    >
      <UploadIcon className="mx-auto mb-1.5 size-6 text-secondary-text" />

      <label htmlFor={id} className="block text-sm text-secondary-text">
        {label}
      </label>

      <p id={hintId} className="mt-1 text-xs text-secondary-text">
        PDF, PNG or JPG · sample file only
      </p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        disabled={disabled}
        onChange={handleChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        className="mx-auto mt-2 block w-full max-w-64 overflow-hidden rounded-md border border-border bg-input text-xs text-foreground file:mr-2 file:border-0 file:bg-primary file:px-3 file:py-2 file:text-xs file:font-medium file:text-primary-foreground hover:file:bg-emphasis hover:file:text-emphasis-foreground disabled:cursor-not-allowed disabled:opacity-60"
      />

      {!value && (
        <p className="mt-2 text-xs text-secondary-text">
          File selection is demonstrated; nothing is uploaded.
        </p>
      )}

      {value && (
        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-secondary-text">
          <span className="max-w-64 truncate">{value.name}</span>
          <button
            type="button"
            disabled={disabled}
            onClick={clearFile}
            className="font-medium text-foreground underline disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={`Remove ${value.name}`}
          >
            Remove
          </button>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export default FileUploadField;
