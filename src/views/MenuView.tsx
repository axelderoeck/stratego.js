import { BookOpen, Bot, Globe, Grid3x3, Hourglass, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { needsYou } from "@shared/client/summary";
import { HeroField } from "@/components/brand/HeroField";
import { LogoMark } from "@/components/brand/marks";
import { MenuButton, MenuTile } from "@/components/menu/MenuButton";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useYourGames } from "@/hooks/useYourGames";

/** The title screen: what you can do, in big buttons. */
export function MenuView() {
  const { t } = useTranslation();
  const { seats, games } = useYourGames();
  const waiting = games?.filter(needsYou).length ?? 0;
  const returning = seats.length > 0;
  useDocumentTitle();

  return (
    <div className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-12 py-8 md:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
          <LogoMark className="size-16" />
          <h1 className="font-display text-6xl leading-none font-bold tracking-wide">
            {t("app.name")}
          </h1>
          <p className="text-lg font-semibold">{t("menu.tagline")}</p>
          {!returning && <p className="max-w-prose text-muted-foreground">{t("menu.lead")}</p>}
        </div>

        <nav aria-label={t("nav.main")} className="flex flex-col gap-4">
          <ul className="flex flex-col gap-3">
            <li>
              <MenuButton
                to="/online"
                icon={Globe}
                title={t("menu.online.title")}
                text={t("menu.online.text")}
              />
            </li>
            <li>
              <MenuButton
                to="/computer"
                icon={Bot}
                title={t("menu.computer.title")}
                text={t("menu.computer.text")}
              />
            </li>
            {returning && (
              <li>
                <MenuButton
                  to="/games"
                  icon={Hourglass}
                  title={t("menu.games.title")}
                  text={
                    waiting > 0 ? t("home.games.waiting", { count: waiting }) : t("menu.games.text")
                  }
                  count={waiting}
                />
              </li>
            )}
          </ul>
          <ul className="grid grid-cols-3 gap-3">
            <li>
              <MenuTile to="/setups" icon={Grid3x3} label={t("nav.setups")} />
            </li>
            <li>
              <MenuTile to="/rules" icon={BookOpen} label={t("nav.rules")} />
            </li>
            <li>
              <MenuTile to="/settings" icon={Settings} label={t("nav.settings")} />
            </li>
          </ul>
        </nav>
      </div>

      <div className="p-1.5 max-md:hidden">
        <HeroField />
      </div>
    </div>
  );
}
