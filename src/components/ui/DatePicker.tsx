import { CalendarIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import {
  formatButtonDate,
  getTodayIsoDate,
  isValidIsoDate,
  parseIsoDate,
  toIsoDate,
  WEEKDAYS,
} from "@/utils/datePicker.utils";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FC,
} from "react";
import { createPortal } from "react-dom";

interface DatePickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minDate?: string;
  maxDate?: string;
  name?: string;
  containerClassName?: string;
}

const DatePicker: FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  name,
  containerClassName,
}) => {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({
    left: 0,
    top: 0,
  });

  const initialDate = parseIsoDate(value) ?? parseIsoDate(getTodayIsoDate())!;
  const [visibleMonth, setVisibleMonth] = useState(
    () =>
      new Date(
        Date.UTC(initialDate.getUTCFullYear(), initialDate.getUTCMonth(), 1),
      ),
  );

  const updatePopoverPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(320, Math.max(0, viewportWidth - 16));
    const maxLeft = Math.max(8, viewportWidth - width - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    const maxHeight = Math.max(0, viewportHeight - 16);
    const popoverHeight = Math.min(
      popoverRef.current?.offsetHeight || 360,
      maxHeight,
    );
    const belowTop = rect.bottom + 8;
    const top =
      belowTop + popoverHeight <= viewportHeight - 8
        ? belowTop
        : Math.max(8, rect.top - popoverHeight - 8);

    setPopoverStyle((current) =>
      current.left === left &&
      current.top === top &&
      current.width === width &&
      current.maxHeight === maxHeight
        ? current
        : { left, top, width, maxHeight },
    );
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleOutsidePointer = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target) &&
        !popoverRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    let frame = 0;
    const schedulePositionUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updatePopoverPosition();
      });
    };

    updatePopoverPosition();
    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", schedulePositionUpdate);
    window.addEventListener("scroll", schedulePositionUpdate, {
      capture: true,
      passive: true,
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", schedulePositionUpdate);
      window.removeEventListener("scroll", schedulePositionUpdate, true);
    };
  }, [open, updatePopoverPosition]);

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getUTCFullYear();
    const month = visibleMonth.getUTCMonth();
    const firstDay = new Date(Date.UTC(year, month, 1));
    const gridStartDay = firstDay.getUTCDay();

    return Array.from(
      { length: 42 },
      (_, index) => new Date(Date.UTC(year, month, 1 - gridStartDay + index)),
    );
  }, [visibleMonth]);

  const today = getTodayIsoDate();
  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(visibleMonth);

  const isDisabledDate = (date: string) =>
    (isValidIsoDate(minDate) && date < minDate) ||
    (isValidIsoDate(maxDate) && date > maxDate);

  const openCalendar = () => {
    const selectedDate = parseIsoDate(value);

    if (selectedDate) {
      setVisibleMonth(
        new Date(
          Date.UTC(
            selectedDate.getUTCFullYear(),
            selectedDate.getUTCMonth(),
            1,
          ),
        ),
      );
    }

    updatePopoverPosition();
    setOpen(true);
  };

  const selectDate = (date: string) => {
    if (isDisabledDate(date)) return;

    onChange(date);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const changeMonth = (amount: number) => {
    setVisibleMonth(
      (current) =>
        new Date(
          Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + amount, 1),
        ),
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative min-w-0", containerClassName)}
    >
      {name && <input type="hidden" name={name} value={value} />}

      <label
        htmlFor={`${id}-trigger`}
        onClick={openCalendar}
        className="block cursor-pointer text-sm text-secondary-text"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-calendar`}
        onClick={() => (open ? setOpen(false) : openCalendar())}
        className="mt-2 flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-input px-3 text-left text-sm text-foreground hover:border-muted-text focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span className="truncate">{formatButtonDate(value)}</span>
        <CalendarIcon className="size-4 shrink-0 text-secondary-text" />
      </button>

      {createPortal(
        <div
          ref={popoverRef}
          id={`${id}-calendar`}
          role="dialog"
          aria-label={`${label} calendar`}
          aria-hidden={!open}
          style={popoverStyle}
          className={cn(
            "date-picker-popover fixed z-50 max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-xl border border-border bg-surface p-3 shadow-xl transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none",
            open
              ? "visible translate-y-0 scale-100 opacity-100"
              : "pointer-events-none invisible -translate-y-1 scale-[.98] opacity-0",
          )}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
              className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-hover focus-visible:outline-2"
            >
              <ChevronRightIcon className="size-4 rotate-180" />
            </button>

            <p className="font-semibold text-foreground">{monthLabel}</p>

            <button
              type="button"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
              className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-hover focus-visible:outline-2"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Calendar days"
            className="grid grid-cols-7 gap-1 text-center text-xs"
          >
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                aria-hidden="true"
                className="py-2 font-medium text-secondary-text"
              >
                {day}
              </span>
            ))}

            {calendarDays.map((date) => {
              const isoDate = toIsoDate(date);
              const isCurrentMonth =
                date.getUTCMonth() === visibleMonth.getUTCMonth();
              const isSelected = isoDate === value;
              const isToday = isoDate === today;
              const disabled = isDisabledDate(isoDate);

              return (
                <button
                  key={isoDate}
                  type="button"
                  disabled={disabled}
                  aria-label={formatButtonDate(isoDate)}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => selectDate(isoDate)}
                  className={cn(
                    "size-9 justify-self-center rounded-md text-sm transition-colors motion-reduce:transition-none",
                    isSelected
                      ? "bg-primary font-semibold text-primary-foreground"
                      : isToday
                        ? "border border-primary text-foreground"
                        : "text-foreground hover:bg-hover",
                    !isCurrentMonth && !isSelected && "text-muted-text",
                    disabled &&
                      "cursor-not-allowed opacity-40 hover:bg-transparent",
                  )}
                >
                  {date.getUTCDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <button
              type="button"
              disabled={!value}
              onClick={() => {
                onChange("");
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="text-sm text-secondary-text hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>

            <button
              type="button"
              disabled={isDisabledDate(today)}
              onClick={() => selectDate(today)}
              className="text-sm font-medium text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              Today
            </button>
          </div>
        </div>,
        triggerRef.current?.closest("dialog") ?? document.body,
      )}
    </div>
  );
};

export default DatePicker;
