import { LogIn, Swords } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MenuButton } from "@/components/menu/MenuButton";
import { MenuScreen } from "@/components/menu/MenuScreen";

/** Playing a friend: host a game, or join one. */
export function OnlineView() {
  const { t } = useTranslation();
  return (
    <MenuScreen title={t("menu.online.title")} lead={t("menu.online.lead")}>
      <ul className="flex flex-col gap-3">
        <li>
          <MenuButton
            to="/online/host"
            icon={Swords}
            title={t("menu.host.title")}
            text={t("menu.host.text")}
          />
        </li>
        <li>
          <MenuButton
            to="/online/join"
            icon={LogIn}
            title={t("menu.join.title")}
            text={t("menu.join.text")}
          />
        </li>
      </ul>
    </MenuScreen>
  );
}
