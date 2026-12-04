import { useTranslation } from "react-i18next";
import { Outlet, ScrollRestoration, useMatch, type Location } from "react-router";
import { AppHeader } from "@/components/layout/AppHeader";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/utils/cn";

/**
 * Scroll positions are kept per history entry. A page loaded fresh has the key
 * "default" whatever its path, so key those by path instead.
 */
const scrollKey = (location: Location) =>
  location.key === "default" ? location.pathname : location.key;

/** Header and page area, inside the safe areas of a notched phone. */
export function RootLayout() {
  const { t } = useTranslation();
  // A game fills the screen, so its page has thinner margins.
  const game = useMatch("/play/:code") !== null;
  return (
    <div
      className="app-shell contours flex min-h-[calc(100dvh+env(safe-area-inset-top))] flex-col"
      data-route={game ? "game" : undefined}
    >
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
        className={cn(
          "flex w-full flex-1 flex-col outline-none",
          game
            ? "pr-[max(0.5rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(0.5rem,env(safe-area-inset-left))]"
            : "pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]",
        )}
      >
        <Outlet />
      </main>
      <Toaster />
      <ScrollRestoration getKey={scrollKey} />
    </div>
  );
}
