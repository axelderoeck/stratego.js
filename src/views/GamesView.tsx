import { useTranslation } from "react-i18next";
import { needsYou } from "@shared/client/summary";
import { MenuScreen } from "@/components/menu/MenuScreen";
import { YourGames } from "@/components/menu/YourGames";
import { useYourGames } from "@/hooks/useYourGames";

/** The games on this device, the ones waiting for you first. */
export function GamesView() {
  const { t } = useTranslation();
  const yours = useYourGames();
  const waiting = yours.games?.filter(needsYou).length ?? 0;
  return (
    <MenuScreen
      title={t("menu.games.title")}
      lead={waiting > 0 ? t("home.games.waiting", { count: waiting }) : undefined}
      className="max-w-3xl"
    >
      <YourGames {...yours} />
    </MenuScreen>
  );
}
