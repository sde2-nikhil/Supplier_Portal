import NavIcon from "@/components/ui/NavIcon";
import SearchField from "@/components/ui/SearchField";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { cn } from "@/utils/cn";
import { searchNav } from "@/utils/navigation.utils";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FC,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router-dom";

const ScreenSearch: FC = () => {
  const navigate = useNavigate();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const { hasAccess } = useBrandAccess();

  const results = useMemo(
    () => searchNav(query, { brandAccess: hasAccess }),
    [query, hasAccess],
  );
  const showList = open && query.trim() !== "";

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [open]);

  const go = (path: string) => {
    navigate(path);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      const target = results[active];
      if (target) {
        event.preventDefault();
        go(target.path);
      }
    } else if (event.key === "Escape") {
      setQuery("");
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative hidden md:block">
      <SearchField
        ref={inputRef}
        className="w-56 lg:w-72"
        role="combobox"
        aria-label="Find a screen"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={
          showList && results[active] ? `${listId}-${active}` : undefined
        }
        aria-autocomplete="list"
        placeholder="Find a screen…"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(value) => {
          setQuery(value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute right-0 top-full z-40 mt-2 max-h-72 w-72 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          {results.length === 0 ? (
            <li className="px-3 py-3 text-sm text-secondary-text">
              No screens match “{query.trim()}”.
            </li>
          ) : (
            results.map((item, index) => (
              <li
                key={item.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onClick={() => go(item.path)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground",
                  index === active && "inverted",
                )}
              >
                <NavIcon
                  name={item.icon}
                  className="size-4 shrink-0 text-secondary-text"
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="truncate text-xs text-secondary-text">
                  {item.groupTitle}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default ScreenSearch;
