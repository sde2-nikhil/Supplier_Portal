import SearchField from "@/components/ui/SearchField";
import { usePopupSelect } from "@/hooks/usePopupSelect";
import type { PopupAlign } from "@/types/filter.utils.types";
import { cn } from "@/utils/cn";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface PopupSelectSearch<T> {
  placeholder: string;
  emptyText: string;
  filter: (item: T, query: string) => boolean;
}

export interface PopupSelectProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  value: string;
  onSelect: (item: T) => void | Promise<void>;
  label: string;
  renderTrigger: (state: {
    open: boolean;
    selected: T | undefined;
    busy: boolean;
  }) => ReactNode;
  renderOption: (
    item: T,
    state: { selected: boolean; active: boolean },
  ) => ReactNode;
  triggerClassName?: string;
  containerClassName?: string;
  optionClassName?: string;
  triggerLabel?: string;
  disabled?: boolean;
  name?: string;
  popupWidth?: number;
  align?: PopupAlign;
  search?: PopupSelectSearch<T>;
  footer?: ReactNode;
  onFooterClick?: () => void;
  errorText?: string;
  closeOnPointerLeave?: boolean;
}

const PopupSelect = <T,>({
  items,
  getKey,
  value,
  onSelect,
  label,
  renderTrigger,
  renderOption,
  triggerClassName,
  containerClassName,
  optionClassName,
  triggerLabel,
  disabled = false,
  name,
  popupWidth,
  align,
  search,
  footer,
  onFooterClick,
  errorText,
  closeOnPointerLeave,
}: PopupSelectProps<T>) => {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const normalized = query.trim().toLowerCase();
  const filter = search?.filter;
  const visible = useMemo(
    () =>
      filter && normalized
        ? items.filter((item) => filter(item, normalized))
        : items,
    [items, filter, normalized],
  );

  const s = usePopupSelect({
    count: visible.length,
    selectedIndex: visible.findIndex((item) => getKey(item) === value),
    onChoose: (index) => onSelect(visible[index]),
    disabled: disabled || items.length === 0,
    popupWidth,
    align,
    closeOnPointerLeave,
  });

  const { open, positioned, setActiveIndex, listRef } = s;
  const searchable = Boolean(search);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
    s.resetNavigation();
    if (listRef.current) listRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalized]);

  useEffect(() => {
    if (!searchable || !open || !positioned) return;
    if (window.matchMedia?.("(pointer: fine)").matches) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [searchable, open, positioned]);

  const selected = items.find((item) => getKey(item) === value);

  return (
    <div
      ref={s.containerRef}
      onPointerLeave={s.onContainerPointerLeave}
      className={cn("relative min-w-0", containerClassName)}
    >
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}

      <button
        ref={s.triggerRef}
        type="button"
        role="combobox"
        aria-label={triggerLabel ?? label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={s.listboxId}
        aria-activedescendant={
          !searchable && open && s.activeIndex >= 0
            ? s.optionId(s.activeIndex)
            : undefined
        }
        aria-busy={s.busy}
        disabled={disabled || items.length === 0}
        onClick={s.toggle}
        onKeyDown={s.onTriggerKeyDown}
        className={triggerClassName}
      >
        {renderTrigger({ open, selected, busy: s.busy })}
      </button>

      {s.portalTarget &&
        createPortal(
          <div
            ref={s.popupRef}
            aria-hidden={!open}
            style={s.popupStyle}
            onClick={(event) => event.stopPropagation()}
            className={cn(
              "z-50 flex flex-col transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none",
              s.placeAbove ? "pb-2" : "pt-2",
              open
                ? "visible translate-y-0 scale-100 opacity-100"
                : cn(
                    "invisible scale-[.98] opacity-0",
                    s.placeAbove ? "translate-y-1" : "-translate-y-1",
                  ),
            )}
          >
            <div
              className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface text-foreground shadow-lg"
              style={{ maxHeight: s.maxHeight }}
            >
              {search && (
                <div
                  ref={s.headerRef}
                  className="shrink-0 border-b border-border p-2"
                >
                  <SearchField
                    ref={searchRef}
                    value={query}
                    onChange={setQuery}
                    onKeyDown={s.onSearchKeyDown}
                    enterKeyHint="search"
                    placeholder={search.placeholder}
                    aria-label={search.placeholder}
                    aria-controls={s.listboxId}
                    aria-activedescendant={
                      visible.length > 0 && s.activeIndex >= 0
                        ? s.optionId(s.activeIndex)
                        : undefined
                    }
                    autoComplete="off"
                    spellCheck={false}
                    className="h-9 rounded-md"
                  />
                </div>
              )}

              <div
                ref={s.listRef}
                id={s.listboxId}
                role="listbox"
                aria-label={label}
                aria-busy={s.busy}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") s.setActiveIndex(-1);
                }}
                className="relative min-h-0 max-h-60 flex-1 overflow-y-auto overscroll-contain p-1"
              >
                {visible.length === 0 && search && (
                  <p className="px-3 py-6 text-center text-sm text-muted-text">
                    {search.emptyText}
                  </p>
                )}

                {visible.map((item, index) => {
                  const key = getKey(item);
                  const isSelected = key === value;
                  const isActive = index === s.activeIndex;

                  return (
                    <div
                      key={key}
                      id={s.optionId(index)}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={s.busy || undefined}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse")
                          s.setActiveIndex(index);
                      }}
                      onClick={() => void s.choose(index)}
                      className={cn(
                        "cursor-pointer rounded-md px-3 py-2 text-sm",
                        isActive ? "inverted" : "",
                        isSelected ? "font-semibold text-foreground" : "",
                        s.busy ? "cursor-wait opacity-60" : "",
                        optionClassName,
                      )}
                    >
                      {renderOption(item, {
                        selected: isSelected,
                        active: isActive,
                      })}
                    </div>
                  );
                })}
              </div>

              {footer && (
                <div
                  ref={s.footerRef}
                  className="shrink-0 border-t border-border p-2"
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") s.setActiveIndex(-1);
                  }}
                  onClick={() => {
                    s.close();
                    onFooterClick?.();
                  }}
                >
                  {footer}
                </div>
              )}

              {s.failed && errorText && (
                <p
                  role="alert"
                  className="shrink-0 border-t border-danger-border bg-danger-surface px-3 py-2 text-xs text-danger-foreground"
                >
                  {errorText}
                </p>
              )}
            </div>
          </div>,
          s.portalTarget,
        )}
    </div>
  );
};

export default PopupSelect;
