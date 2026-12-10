import BrandMark from "@/components/common/BrandMark";
import LanguageSelect from "@/components/common/LanguageSelect";
import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "@/assets/icons/icons";
import { ROUTES } from "@/constants/routes";
import { LANDING_NAV } from "@/features/landing/constants";
import type { LandingLink } from "@/features/landing/types";
import { cn } from "@/utils/cn";
import { useEffect, useId, useRef, useState, type FC } from "react";
import { Link, useLocation } from "react-router-dom";
import { scrollToElement } from "@/utils/scroll.utils";

const LandingHeader: FC = () => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const { signal } = controller;

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        buttonRef.current?.focus();
      },
      { signal },
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
      },
      { signal },
    );
    window.matchMedia?.("(min-width: 75rem)").addEventListener(
      "change",
      (event) => {
        if (event.matches) setOpen(false);
      },
      { signal },
    );

    return () => controller.abort();
  }, [open]);

  const linkClass =
    "text-secondary-text transition-colors hover:text-foreground";

  return (
    <header
      ref={headerRef}
      data-sticky-offset=""
      className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-8 desk:px-10">
        <Link
          to={ROUTES.root}
          aria-label="ARB Supplier Portal, home"
          onClick={close}
          className="rounded-md"
        >
          <BrandMark />
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <nav
            aria-label="Main"
            className="mr-4 hidden items-center gap-6 text-sm desk:flex"
          >
            {LANDING_NAV.map((item) => (
              <NavItem key={item.id} item={item} className={linkClass} />
            ))}
          </nav>

          <LanguageSelect />
          <ThemeIconButton />

          <div className="hidden md:block">
            <ButtonLink to={ROUTES.login} variant="outline">
              Sign in
              <ArrowRightIcon className="size-4" />
            </ButtonLink>
          </div>

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover-invert desk:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id={menuId}
          aria-label="Menu"
          className="absolute inset-x-0 top-full border-b border-border bg-surface shadow-lg desk:hidden"
        >
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-8">
            {LANDING_NAV.map((item) => (
              <li key={item.id}>
                <NavItem
                  item={item}
                  onClick={close}
                  className={cn(
                    "flex h-11 items-center rounded-lg px-3 text-sm font-medium text-foreground hover-invert",
                  )}
                />
              </li>
            ))}
            <li className="md:hidden">
              <Link
                to={ROUTES.login}
                onClick={close}
                className="flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-foreground hover-invert"
              >
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};

export default LandingHeader;

interface NavItemProps {
  item: LandingLink;
  className?: string;
  onClick?: () => void;
}

const NavItem: FC<NavItemProps> = ({ item, className, onClick }) => {
  const { pathname } = useLocation();

  if (item.kind === "route") {
    return (
      <Link to={item.to} className={className} onClick={onClick}>
        {item.label}
      </Link>
    );
  }

  const id = item.href.replace(/^#/, "");

  return (
    <Link
      to={{ pathname: ROUTES.root, hash: id }}
      className={className}
      onClick={(event) => {
        onClick?.();
        if (pathname !== ROUTES.root) return;
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        scrollToElement(target);
      }}
    >
      {item.label}
    </Link>
  );
};
