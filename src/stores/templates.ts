import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { TEMPLATE_NAME_MAX, isTemplate } from "@shared/client/templates";
import type { Template } from "@shared/client/templates";
import type { PieceKind } from "@shared/engine";

interface TemplateInput {
  /** Leave out to save a new template. */
  id?: string;
  name: string;
  kinds: PieceKind[];
}

interface TemplatesState {
  /** Saved setups, the last saved first. */
  templates: Template[];
  /** Save a new template, or replace the one with this id. Returns the id. */
  save: (template: TemplateInput) => string;
  remove: (id: string) => void;
}

/** Unique enough on one device; crypto.randomUUID needs https, which a home server may not have. */
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** The setups saved on this device. There are no accounts, so they stay here. */
export const useTemplates = create<TemplatesState>()(
  persist(
    (set) => ({
      templates: [],
      save: ({ id = newId(), name, kinds }) => {
        const template = {
          id,
          name: name.trim().slice(0, TEMPLATE_NAME_MAX),
          kinds,
          updatedAt: Date.now(),
        };
        set((state) => ({
          templates: [template, ...state.templates.filter((item) => item.id !== id)],
        }));
        return id;
      },
      remove: (id) =>
        set((state) => ({ templates: state.templates.filter((item) => item.id !== id) })),
    }),
    {
      name: "fogline:templates",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: ({ templates }) => ({ templates }),
      // Leave out anything broken, so every template can be placed as it is.
      merge: (persisted, current) => {
        const stored = (persisted as { templates?: unknown } | undefined)?.templates;
        return { ...current, templates: Array.isArray(stored) ? stored.filter(isTemplate) : [] };
      },
    },
  ),
);
