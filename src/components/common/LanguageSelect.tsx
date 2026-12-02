import FlagIcon from "@/components/common/FlagIcon";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import SearchField from "@/components/ui/SearchField";
import { GAP, MARGIN, MAX_HEIGHT, TRIGGER, WIDTH } from "@/constants/languages";
import { useLanguage } from "@/hooks/useLanguage";
import { LANGUAGES, type LanguageCode } from "@/i18n/languages";
import { getLanguage } from "@/i18n/utils";
import { cn } from "@/utils/cn";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FC,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

export type Variant = "full" | "compact" | "icon";

interface LanguageSelectProps {
  variant?: Variant;
  className?: string;
  value?: LanguageCode;
  onChange?: (code: LanguageCode) => void | Promise<void>;
  disabled?: boolean;
}

const LanguageSelect: FC<LanguageSelectProps> = ({
  variant = "compact",
  className,
  value,
  onChange,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const app = useLanguage();
  const current = value ? getLanguage(value) : app.current;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [style, setStyle] = useState<CSSProperties | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.startsWith(q),
    );
  }, [query]);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    setQuery("");
    setFailed(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const openPopup = () => {
    if (disabled) return;
    setPortalTarget(triggerRef.current?.closest("dialog") ?? document.body);
    setQuery("");
    setFailed(false);
    setActiveIndex(
      Math.max(
        0,
        LANGUAGES.findIndex((l) => l.code === current.code),
      ),
    );
    setOpen(true);
  };

  const choose = async (code: LanguageCode | undefined) => {
    if (!code || busy) return;
    if (code === current.code) {
      close(true);
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      if (onChange) await onChange(code);
      else await app.change(code);
      close(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  useLayoutEffect(() => {
    if (!open || !portalTarget) return;
    const inDialog = portalTarget instanceof HTMLDialogElement;

    const update = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const origin = inDialog
        ? portalTarget.getBoundingClientRect()
        : new DOMRect(
            0,
            0,
            window.innerWidth,
            window.visualViewport?.height ?? window.innerHeight,
          );

      const relLeft = rect.left - origin.left;
      const relRight = rect.right - origin.left;
      const relTop = rect.top - origin.top;
      const relBottom = rect.bottom - origin.top;

      const width = Math.min(WIDTH, origin.width - MARGIN * 2);
      const left = Math.min(
        Math.max(MARGIN, relRight - width),
        origin.width - width - MARGIN,
      );

      const spaceBelow = origin.height - relBottom - GAP - MARGIN;
      const spaceAbove = relTop - GAP - MARGIN;
      const above = spaceBelow < 240 && spaceAbove > spaceBelow;
      const maxHeight = Math.min(MAX_HEIGHT, above ? spaceAbove : spaceBelow);
      const position = inDialog ? "absolute" : "fixed";
      const bottomBase = inDialog ? origin.height : window.innerHeight;

      setStyle(
        above
          ? {
              position,
              left,
              width,
              maxHeight,
              bottom: bottomBase - relTop + GAP,
            }
          : { position, left, width, maxHeight, top: relBottom + GAP },
      );
      void relLeft;
    };

    update();
    const onScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        popupRef.current?.contains(event.target)
      )
        return;
      update();
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, true);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [open, portalTarget]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (
        triggerRef.current?.contains(event.target) ||
        popupRef.current?.contains(event.target)
      )
        return;
      close();
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open, close]);

  const positioned = style !== null;

  useEffect(() => {
    if (!open || !positioned) return;
    if (window.matchMedia?.("(pointer: fine)").matches) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [open, positioned]);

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
        if (event.nativeEvent.isComposing) break; // IME (CJK) composition
        void choose(filtered[activeIndex]?.code);
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation(); // don't also close a parent <dialog>
        close(true);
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
        aria-label={`${t("common.language")}: ${current.name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openPopup())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "inline-flex shrink-0 items-center text-foreground transition-colors hover-invert disabled:cursor-not-allowed disabled:opacity-50",
          TRIGGER[variant],
          className,
        )}
      >
        <FlagIcon iso={current.flag} className="text-lg" />
        {variant === "full" && (
          <span lang={current.code} className="max-w-32 truncate">
            {current.nativeName}
          </span>
        )}
        {variant === "compact" && (
          <span className="font-medium uppercase">{current.code}</span>
        )}
        {variant !== "icon" &&
          (open ? (
            <ChevronUpIcon className="size-4 text-secondary-text" />
          ) : (
            <ChevronDownIcon className="size-4 text-secondary-text" />
          ))}
      </button>

      {open &&
        portalTarget &&
        style &&
        createPortal(
          <div
            ref={popupRef}
            style={style}
            className="z-50 flex flex-col overflow-hidden rounded-lg border border-border bg-surface text-foreground shadow-lg"
          >
            <div className="shrink-0 border-b border-border p-2">
              <SearchField
                ref={searchRef}
                value={query}
                onChange={setQuery}
                onKeyDown={handleSearchKeyDown}
                placeholder={t("common.searchLanguage")}
                aria-label={t("common.searchLanguage")}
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
              aria-label={t("common.language")}
              aria-busy={busy}
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
            >
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-muted-text">
                  {t("common.noResults")}
                </p>
              )}
              {filtered.map((language, index) => (
                <div
                  key={language.code}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={language.code === current.code}
                  aria-disabled={busy}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setActiveIndex(index);
                  }}
                  onClick={() => void choose(language.code)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm",
                    index === activeIndex ? "inverted" : "",
                    language.code === current.code ? "font-semibold" : "",
                    busy ? "cursor-wait opacity-60" : "",
                  )}
                >
                  <FlagIcon iso={language.flag} />
                  <span className="min-w-0 flex-1">
                    <span lang={language.code} className="block truncate">
                      {language.nativeName}
                    </span>
                    {language.nativeName !== language.name && (
                      <span className="block truncate text-xs font-normal text-secondary-text">
                        {language.name}
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>

            {failed && (
              <p
                role="alert"
                className="shrink-0 border-t border-danger-border bg-danger-surface px-3 py-2 text-xs text-danger-foreground"
              >
                {t("common.languageLoadError")}
              </p>
            )}
          </div>,
          portalTarget,
        )}
    </>
  );
};

export default LanguageSelect;
