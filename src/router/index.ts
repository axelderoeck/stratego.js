import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { GameView } from "@/views/GameView";
import { HomeView } from "@/views/HomeView";
import { NotFoundView } from "@/views/NotFoundView";
import { RulesView } from "@/views/RulesView";
import { SettingsView } from "@/views/SettingsView";

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomeView },
      { path: "play/:code", Component: GameView },
      { path: "rules", Component: RulesView },
      { path: "settings", Component: SettingsView },
      { path: "*", Component: NotFoundView },
    ],
  },
]);
