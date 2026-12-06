import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { GameView } from "@/views/GameView";
import { GamesView } from "@/views/GamesView";
import { JoinView } from "@/views/JoinView";
import { MenuView } from "@/views/MenuView";
import { ComputerView, HostView } from "@/views/NewGameView";
import { NotFoundView } from "@/views/NotFoundView";
import { OnlineView } from "@/views/OnlineView";
import { RulesView } from "@/views/RulesView";
import { SettingsView } from "@/views/SettingsView";
import { TemplateEditorView } from "@/views/TemplateEditorView";
import { TemplatesView } from "@/views/TemplatesView";

/** A screen's parent, where its back button leads (useBack). The menu has none. */
const up = (path: string) => ({ up: path });

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: MenuView },
      { path: "online", Component: OnlineView, handle: up("/") },
      { path: "online/host", Component: HostView, handle: up("/online") },
      { path: "online/join", Component: JoinView, handle: up("/online") },
      { path: "computer", Component: ComputerView, handle: up("/") },
      { path: "games", Component: GamesView, handle: up("/") },
      { path: "play/:code", Component: GameView, handle: up("/") },
      { path: "setups", Component: TemplatesView, handle: up("/") },
      { path: "setups/new", Component: TemplateEditorView, handle: up("/setups") },
      { path: "setups/:id", Component: TemplateEditorView, handle: up("/setups") },
      { path: "rules", Component: RulesView, handle: up("/") },
      { path: "settings", Component: SettingsView, handle: up("/") },
      { path: "*", Component: NotFoundView, handle: up("/") },
    ],
  },
]);
