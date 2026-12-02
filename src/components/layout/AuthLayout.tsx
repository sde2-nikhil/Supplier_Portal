import LanguageSelect from "@/components/common/LanguageSelect";
import Logo from "@/components/common/Logo";
import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import BrandPanel from "@/components/layout/BrandPanel";
import type { FC } from "react";
import { Outlet } from "react-router-dom";

const AuthLayout: FC = () => {
  return (
    <div className="min-h-svh bg-surface md:bg-background lg:grid lg:grid-cols-2 lg:bg-surface">
      <BrandPanel className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh" />

      <div className="flex min-h-svh flex-col">
        <header className="flex items-center px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
          <Logo className="lg:hidden" />
          <div className="ml-auto flex items-center gap-2">
            <LanguageSelect />
            <ThemeIconButton />
          </div>
        </header>

        <main className="flex flex-1 flex-col px-4 pb-8 pt-6 sm:px-8 md:justify-center md:py-10">
          <div className="mx-auto w-full max-w-sm md:max-w-md md:rounded-2xl md:border md:border-border md:bg-surface md:p-10 lg:max-w-md lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
