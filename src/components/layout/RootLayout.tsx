import { useTranslation } from "react-i18next";
import { Outlet, ScrollRestoration, type Location } from "react-router";
import { AppHeader } from "@/components/layout/AppHeader";
import { Toaster } from "@/components/ui/sonner";

/**
 * Scroll positions are kept per history entry. A page loaded fresh has the key
 * "default" whatever its path, so key those by path instead.
 */
const scrollKey = (location: Location) =>
  location.key === "default" ? location.pathname : location.key;

/** Header and page area, inside the safe areas of a notched phone. */
export function RootLayout() {
  const { t } = useTranslation();
  return (
    <div className="contours flex min-h-[calc(100dvh+env(safe-area-inset-top))] flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-[calc(env(safe-area-inset-top)+0.5rem)] focus:left-4"
      >
        {t("nav.skip")}
      </a>
      <AppHeader />
      <main
        id="main"
        tabIndex={-1}
        className="flex w-full flex-1 flex-col pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] outline-none"
      >
        <Outlet />
      </main>
      <Toaster />
      <ScrollRestoration getKey={scrollKey} />
    </div>
  );
}
