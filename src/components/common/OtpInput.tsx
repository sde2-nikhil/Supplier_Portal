import { OTP_LENGTH } from "@/constants/auth";
import { normalizeOtp } from "@/features/auth/auth.utils";
import { cn } from "@/utils/cn";
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ClipboardEvent,
  type FC,
  type KeyboardEvent,
  type Ref,
} from "react";

export interface OtpInputHandle {
  focus: (index?: number) => void;
}

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label: string;
  length?: number;
  error?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  ref?: Ref<OtpInputHandle>;
}

const OtpInput: FC<OtpInputProps> = ({
  value,
  onChange,
  onComplete,
  label,
  length = OTP_LENGTH,
  error,
  disabled = false,
  autoFocus = false,
  ref,
}) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const pendingFocus = useRef<number | null>(null);
  const errorId = `${useId()}-error`;

  useImperativeHandle(
    ref,
    () => ({
      focus: (index = 0) =>
        inputs.current[Math.max(0, Math.min(index, length - 1))]?.focus(),
    }),
    [length],
  );

  useLayoutEffect(() => {
    if (pendingFocus.current === null) return;
    inputs.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  }, [value]);

  const commit = (next: string, focusIndex: number) => {
    const target = Math.max(0, Math.min(focusIndex, length - 1));
    if (next === value) {
      inputs.current[target]?.focus();
      return;
    }
    pendingFocus.current = target;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  const insert = (index: number, digits: string) => {
    const at = digits.length >= length ? 0 : Math.min(index, value.length);
    commit((value.slice(0, at) + digits).slice(0, length), at + digits.length);
  };

  const handleChange = (index: number, raw: string) => {
    if (disabled) return;
    if (raw === "") {
      if (index < value.length)
        commit(value.slice(0, index) + value.slice(index + 1), index);
      return;
    }
    const digits = normalizeOtp(raw, length);
    if (digits === "") return;
    if (digits.length > 1) return insert(index, digits);

    const at = Math.min(index, value.length);
    commit(value.slice(0, at) + digits + value.slice(at + 1), at + 1);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (disabled || event.ctrlKey || event.metaKey || event.altKey) return;

    switch (event.key) {
      case "Backspace":
        event.preventDefault();
        if (index < value.length)
          commit(value.slice(0, index) + value.slice(index + 1), index);
        else if (value.length > 0) commit(value.slice(0, -1), value.length - 1);
        break;
      case "Delete":
        event.preventDefault();
        if (index < value.length)
          commit(value.slice(0, index) + value.slice(index + 1), index);
        break;
      case "ArrowLeft":
        event.preventDefault();
        inputs.current[Math.max(0, index - 1)]?.focus();
        break;
      case "ArrowRight":
        event.preventDefault();
        inputs.current[Math.min(index + 1, value.length, length - 1)]?.focus();
        break;
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    if (disabled) return;
    const digits = normalizeOtp(event.clipboardData.getData("text"), length);
    if (digits) insert(index, digits);
  };

  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby={error ? errorId : undefined}
    >
      <div className="flex justify-center gap-2 sm:gap-3">
        {Array.from({ length }, (_, index) => (
          <div
            key={index}
            className="relative h-12 min-w-0 max-w-14 flex-1 sm:h-14"
          >
            <input
              ref={(element) => {
                inputs.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              enterKeyHint={index === length - 1 ? "done" : "next"}
              aria-label={`Digit ${index + 1} of ${length}`}
              aria-invalid={error ? true : undefined}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoFocus={autoFocus && index === 0}
              readOnly={disabled}
              value={value[index] ?? ""}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              onFocus={(event) => {
                if (index > value.length) {
                  inputs.current[value.length]?.focus();
                  return;
                }
                event.currentTarget.select();
              }}
              className={cn(
                "peer h-full w-full rounded-lg border bg-input text-center text-xl font-semibold text-foreground",
                "caret-transparent transition-colors",
                error
                  ? "border-danger"
                  : "border-border hover:border-muted-text focus:border-foreground",
                disabled && "opacity-60",
              )}
            />

            {!value[index] && !disabled && (
              <span
                aria-hidden="true"
                className="otp-caret pointer-events-none absolute inset-y-0 left-1/2 my-auto hidden h-6 w-0.5 -translate-x-1/2 rounded-full bg-foreground peer-focus:block"
              />
            )}
          </div>
        ))}
      </div>
      {error && (
        <p id={errorId} className="sr-only">
          {error}
        </p>
      )}
    </div>
  );
};

export default OtpInput;
