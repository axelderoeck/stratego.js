import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { LogoMark } from "@/components/brand/marks";
import { buttonVariants } from "@/components/ui/button";
import type { Back } from "@/utils/back";
import { cn } from "@/utils/cn";

const PLACES: Record<string, string> = {
  "/": "nav.menu",
  "/online": "menu.online.title",
  "/games": "menu.games.title",
  "/setups": "nav.setups",
};

/** The name of the screen a back button leads to. */
const placeOf = (path: string) =>
  PLACES[path] ?? (path.startsWith("/play/") ? "nav.game" : "nav.back");

/** The bar above every screen but the menu: the way back, and the app's name. */
export function AppHeader({ back }: { back: Back }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const place = t(placeOf(back.to));

  return (
    <header className="app-header sticky top-0 z-40 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        <Link
          to={back.to}
          aria-label={t("nav.backTo", { place })}
          onClick={(event) => {
            if (!back.pop) return;
            event.preventDefault();
            void navigate(-1);
          }}
          className={cn(buttonVariants({ variant: "ghost" }), "gap-1 pl-2 text-base font-semibold")}
        >
          <ChevronLeft className="size-5" />
          {place}
        </Link>
        <span className="ml-auto flex items-center gap-2">
          <LogoMark className="size-7" />
          <span className="font-display text-xl font-bold tracking-wide">{t("app.name")}</span>
        </span>
      </div>
    </header>
  );
}
