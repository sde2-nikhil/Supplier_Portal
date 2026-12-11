import AppFooter from "@/components/layout/AppFooter";
import ContextBar from "@/components/layout/ContextBar";
import ContextHelp from "@/components/layout/ContextHelp";
import { PAGE_GUTTER } from "@/components/layout/layout";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import MobileDrawer from "@/components/layout/MobileDrawer";
import SidebarContent from "@/components/layout/SidebarContent";
import Topbar from "@/components/layout/Topbar";
import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";

const DashboardLayout: FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = stickyHeaderRef.current;
    if (!header) return;

    const root = document.documentElement;
    const setHeight = () =>
      root.style.setProperty(
        "--app-header-h",
        `${header.getBoundingClientRect().height}px`,
      );

    setHeight();

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(setHeight);
    observer?.observe(header);

    return () => {
      observer?.disconnect();
      root.style.removeProperty("--app-header-h");
    };
  }, []);

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer}>
        <SidebarContent
          active={drawerOpen}
          onNavigate={closeDrawer}
          onClose={closeDrawer}
        />
      </MobileDrawer>

      <aside
        aria-label="Sidebar"
        className="hidden overflow-hidden border-r border-border bg-sidebar [overflow-anchor:none] lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-65"
      >
        <SidebarContent />
      </aside>

      <div className="flex min-h-svh min-w-0 flex-col lg:col-start-2">
        <div ref={stickyHeaderRef} className="sticky top-0 z-30">
          <Topbar onMenu={openDrawer} />
          <ContextBar />
        </div>
        <main
          id="main"
          tabIndex={-1}
          className={`flex-1 py-6 outline-none lg:py-8 ${PAGE_GUTTER}`}
        >
          <Outlet />
          <ContextHelp />
        </main>
        <AppFooter />
      </div>

      <MobileBottomNav onMore={openDrawer} />
      <ScrollRestoration />
    </div>
  );
};

export default DashboardLayout;
