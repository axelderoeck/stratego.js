import { useTranslation } from "react-i18next";
import { Outlet, ScrollRestoration, useMatch, type Location } from "react-router";
import { colorsFor } from "@shared/colors";
import { AppHeader } from "@/components/layout/AppHeader";
import { ArmyColors } from "@/hooks/useArmyColors";
import { useBack } from "@/hooks/useBack";
import { useSettings } from "@/stores/settings";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/utils/cn";

/**
 * Scroll positions are kept per history entry. A page loaded fresh has the key
 * "default" whatever its path, so key those by path instead.
 */
const scrollKey = (location: Location) =>
  location.key === "default" ? location.pathname : location.key;

/** Header and screen, inside the safe areas of a notched phone. The menu has no header. */
export function RootLayout() {
  const { t } = useTranslation();
  const back = useBack();
  // A game draws its own page: the map's ground fills it, safe areas included (GameScreen).
  const game = useMatch("/play/:code") !== null;
  const color = useSettings((state) => state.color);
  return (
    <ArmyColors value={colorsFor(color)}>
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
        {back && <AppHeader back={back} />}
        <main
          id="main"
          tabIndex={-1}
          className={cn(
            "flex w-full flex-1 flex-col outline-none",
            !game &&
              "pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]",
            !back && "pt-[env(safe-area-inset-top)]",
          )}
        >
          <Outlet />
        </main>
        <Toaster />
        <ScrollRestoration getKey={scrollKey} />
      </div>
    </ArmyColors>
  );
}
