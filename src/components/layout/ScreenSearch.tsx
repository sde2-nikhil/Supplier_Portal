import { BookIcon, SearchIcon } from "@/assets/icons/icons";
import NavIcon from "@/components/ui/NavIcon";
import SearchField from "@/components/ui/SearchField";
import { cleanQuery, searchHelpArticles } from "@/features/help-centre/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import type { NavIconKey } from "@/types/navigation.types";
import { cn } from "@/utils/cn";
import { fromLocation, searchNav } from "@/utils/navigation.utils";
import { getHelpArticlePath, getHelpSearchPath } from "@/utils/routes";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FC,
  type KeyboardEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

const MAX_GUIDES = 3;

type SearchOption =
  | {
      kind: "screen";
      id: string;
      label: string;
      hint: string;
      path: string;
      icon: NavIconKey;
    }
  | {
      kind: "guide" | "help-search";
      id: string;
      label: string;
      hint: string;
      path: string;
    };

const ScreenSearch: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const { hasAccess } = useBrandAccess();

  const results = useMemo<SearchOption[]>(() => {
    const q = cleanQuery(query);
    if (!q) return [];
    const screens: SearchOption[] = searchNav(q, {
      brandAccess: hasAccess,
    }).map((item) => ({
      kind: "screen",
      id: `screen-${item.id}`,
      label: item.label,
      hint: item.groupTitle,
      path: item.path,
      icon: item.icon,
    }));
    const guides: SearchOption[] = searchHelpArticles(q)
      .slice(0, MAX_GUIDES)
      .map(({ article }) => ({
        kind: "guide",
        id: `guide-${article.id}`,
        label: article.question,
        hint: "Guide",
        path: getHelpArticlePath(article.id),
      }));
    return [
      ...screens,
      ...guides,
      {
        kind: "help-search",
        id: "help-search",
        label: `Search help for “${q}”`,
        hint: "Help centre",
        path: getHelpSearchPath(q),
      },
    ];
  }, [query, hasAccess]);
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

  const go = (option: SearchOption) => {
    navigate(option.path, {
      state: option.kind === "screen" ? undefined : fromLocation(location),
      viewTransition: option.kind !== "screen",
    });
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
        go(target);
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
        aria-label="Find a screen or guide"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={
          showList && results[active] ? `${listId}-${active}` : undefined
        }
        aria-autocomplete="list"
        placeholder="Find a screen or guide…"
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
          className="animate-fade-in absolute right-0 top-full z-40 mt-2 max-h-80 w-80 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          {results.map((item, index) => (
            <li
              key={item.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActive(index);
              }}
              onClick={() => go(item)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground",
                item.kind === "help-search" &&
                  index > 0 &&
                  "mt-1 border-t border-border",
                index === active && "inverted",
              )}
            >
              {item.kind === "screen" ? (
                <NavIcon
                  name={item.icon}
                  className="size-4 shrink-0 text-secondary-text"
                />
              ) : item.kind === "guide" ? (
                <BookIcon className="size-4 shrink-0 text-secondary-text" />
              ) : (
                <SearchIcon className="size-4 shrink-0 text-secondary-text" />
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <span className="shrink-0 text-xs text-secondary-text">
                {item.hint}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ScreenSearch;
