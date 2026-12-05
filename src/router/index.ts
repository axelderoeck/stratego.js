import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { GameView } from "@/views/GameView";
import { HomeView } from "@/views/HomeView";
import { NotFoundView } from "@/views/NotFoundView";
import { RulesView } from "@/views/RulesView";
import { SettingsView } from "@/views/SettingsView";
import { TemplateEditorView } from "@/views/TemplateEditorView";
import { TemplatesView } from "@/views/TemplatesView";

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomeView },
      { path: "play/:code", Component: GameView },
      { path: "setups", Component: TemplatesView },
      { path: "setups/new", Component: TemplateEditorView },
      { path: "setups/:id", Component: TemplateEditorView },
      { path: "rules", Component: RulesView },
      { path: "settings", Component: SettingsView },
      { path: "*", Component: NotFoundView },
    ],
  },
]);
