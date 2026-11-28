import {
  ChevronDownIcon,
  ChevronUpIcon,
  SettingsIcon,
} from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly FilterOption<T>[];
  label: string;
  disabled?: boolean;
  name?: string;
  containerClassName?: string;
  isIcon?: boolean;
  density?: "default" | "compact";
  footer?: ReactNode;
  onFooterClick?: () => void;
}

const FilterSelect = <T extends string>({
  value,
  onChange,
  options,
  label,
  disabled = false,
  name,
  containerClassName,
  isIcon = true,
  density = "default",
  footer,
  onFooterClick,
}: FilterSelectProps<T>) => {
  const [open, setOpen] = useState(false);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));

  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handleOutsidePointer = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
    };
  }, [open]);

  const openOptions = () => {
    if (disabled || options.length === 0) return;
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
  };

  const chooseOption = (option: FilterOption<T> | undefined) => {
    if (!option) return;

    onChange(option.value);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || options.length === 0) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) {
          openOptions();
        } else {
          setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        }
        break;

      case "ArrowUp":
        event.preventDefault();
        if (!open) {
          openOptions();
        } else {
          setActiveIndex((index) => (index <= 0 ? 0 : index - 1));
        }
        break;

      case "Home":
        if (open) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;

      case "End":
        if (open) {
          event.preventDefault();
          setActiveIndex(options.length - 1);
        }
        break;

      case "Enter":
      case " ":
        event.preventDefault();
        if (open) {
          chooseOption(options[activeIndex]);
        } else {
          openOptions();
        }
        break;

      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;

      case "Tab":
        setOpen(false);
        break;
    }
  };

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div
      ref={containerRef}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && open) setOpen(false);
      }}
      className={cn("relative min-w-0", containerClassName)}
    >
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}

      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        disabled={disabled || options.length === 0}
        onClick={() => (open ? setOpen(false) : openOptions())}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex w-full items-center gap-2 border border-border bg-input text-left disabled:cursor-not-allowed disabled:opacity-50",
          density === "compact"
            ? "h-8 rounded-md px-2 text-xs"
            : "h-11 rounded-lg px-3 text-sm",
        )}
      >
        {isIcon && (
          <SettingsIcon className="size-4 shrink-0 text-secondary-text" />
        )}
        <span className="min-w-0 flex-1 truncate">
          {selectedOption?.label ?? "Select an option"}
        </span>

        <span className="relative size-4 shrink-0">
          <ChevronDownIcon
            className={cn(
              "absolute inset-0 size-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              open ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100",
            )}
          />
          <ChevronUpIcon
            className={cn(
              "absolute inset-0 size-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
            )}
          />
        </span>
      </button>

      <div
        aria-hidden={!open}
        className={cn(
          "absolute left-0 right-0 top-full z-30 pt-2 transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none",
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-[.98] opacity-0",
        )}
      >
        <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-lg">
          <div
            id={listboxId}
            role="listbox"
            aria-label={label}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setActiveIndex(-1);
            }}
            className="max-h-60 overflow-y-auto p-1"
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={option.value === value}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActiveIndex(index);
                }}
                onClick={() => chooseOption(option)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-2 text-sm",
                  index === activeIndex ? "inverted" : "",
                  option.value === value ? "font-semibold text-foreground" : "",
                )}
              >
                {option.label}
              </div>
            ))}
          </div>

          {footer && (
            <div
              className="border-t border-border p-2"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActiveIndex(-1);
              }}
              onClick={() => {
                setOpen(false);
                onFooterClick?.();
              }}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterSelect;
