import FlagIcon from "@/components/common/FlagIcon";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import SearchField from "@/components/ui/SearchField";
import { MARGIN, POPUP_MAX_HEIGHT, POPUP_WIDTH } from "@/constants/countries";
import { GAP } from "@/constants/ui";
import { cn } from "@/utils/cn";
import { COUNTRIES, getCountry } from "@/utils/countries.utils";
import {
  useState,
  type FC,
  type CSSProperties,
  useRef,
  useId,
  useMemo,
  useLayoutEffect,
  useEffect,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

interface CountryCodeSelectProps {
  value: string;
  onChange: (iso: string) => void;
  disabled?: boolean;
  className?: string;
}

const CountryCodeSelect: FC<CountryCodeSelectProps> = ({
  value,
  onChange,
  disabled = false,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [style, setStyle] = useState<CSSProperties | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const selected = getCountry(value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dial.startsWith(q) ||
        c.iso.toLowerCase() === q,
    );
  }, [query]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const openPopup = () => {
    if (disabled) return;
    const index = COUNTRIES.findIndex((c) => c.iso === value);
    setQuery("");
    setActiveIndex(Math.max(0, index));
    setOpen(true);
  };

  const choose = (iso: string | undefined) => {
    if (!iso) return;
    onChange(iso);
    close();
    triggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;

    const update = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;

      const width = Math.min(POPUP_WIDTH, vw - MARGIN * 2);
      const left = Math.min(Math.max(MARGIN, rect.left), vw - width - MARGIN);

      const spaceBelow = vh - rect.bottom - GAP - MARGIN;
      const spaceAbove = rect.top - GAP - MARGIN;
      const placeAbove = spaceBelow < 220 && spaceAbove > spaceBelow;
      const maxHeight = Math.min(
        POPUP_MAX_HEIGHT,
        placeAbove ? spaceAbove : spaceBelow,
      );

      setStyle(
        placeAbove
          ? {
              position: "fixed",
              left,
              width,
              bottom: window.innerHeight - rect.top + GAP,
              maxHeight,
            }
          : {
              position: "fixed",
              left,
              width,
              top: rect.bottom + GAP,
              maxHeight,
            },
      );
    };

    update();
    const handleScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        popupRef.current?.contains(event.target)
      ) {
        return;
      }
      update();
    };

    window.addEventListener("resize", update);
    window.addEventListener("scroll", handleScroll, true);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", handleScroll, true);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (
        triggerRef.current?.contains(event.target) ||
        popupRef.current?.contains(event.target)
      ) {
        return;
      }
      close();
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia?.("(pointer: fine)").matches) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [open, style !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const item = document.getElementById(`${listboxId}-option-${activeIndex}`);
    if (!list || !item) return;
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight;
  }, [open, activeIndex, listboxId, style]);

  useEffect(() => {
    setActiveIndex(0);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [query]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) openPopup();
    }
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        event.preventDefault();
        choose(filtered[activeIndex]?.iso);
        break;
      case "Escape":
        event.preventDefault();
        close();
        triggerRef.current?.focus();
        break;
      case "Tab":
        close();
        break;
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Country code, ${selected.name} +${selected.dial}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openPopup())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex shrink-0 items-center gap-1.5 text-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <span className="text-xl leading-none" aria-hidden="true">
          <FlagIcon iso={selected.iso} />
        </span>
        <span className="text-base font-medium">+{selected.dial}</span>
        {open ? (
          <ChevronUpIcon className="size-4 text-secondary-text" />
        ) : (
          <ChevronDownIcon className="size-4 text-secondary-text" />
        )}
      </button>

      {open &&
        style &&
        createPortal(
          <div
            ref={popupRef}
            style={style}
            className="z-50 flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
          >
            <div className="shrink-0 border-b border-border p-2">
              <SearchField
                ref={searchRef}
                value={query}
                onChange={setQuery}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search country or code"
                aria-label="Search country"
                aria-controls={listboxId}
                aria-activedescendant={
                  filtered.length > 0
                    ? `${listboxId}-option-${activeIndex}`
                    : undefined
                }
                autoComplete="off"
                spellCheck={false}
                className="h-9 rounded-md"
              />
            </div>

            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Countries"
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
            >
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-muted-text">
                  No countries found
                </p>
              )}
              {filtered.map((country, index) => (
                <div
                  key={country.iso}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={country.iso === value}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setActiveIndex(index);
                  }}
                  onClick={() => choose(country.iso)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm",
                    index === activeIndex ? "inverted" : "",
                    country.iso === value ? "font-semibold" : "",
                  )}
                >
                  <span className="text-xl leading-none" aria-hidden="true">
                    <FlagIcon iso={country.iso} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {country.name}
                  </span>
                  <span className="shrink-0 text-secondary-text tabular-nums">
                    +{country.dial}
                  </span>
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default CountryCodeSelect;
