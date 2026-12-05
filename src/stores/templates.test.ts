import { beforeEach, describe, expect, it, vi } from "vitest";

// The store keeps templates in localStorage; a Map is enough for these tests.
const storage = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
});

const { useTemplates } = await import("./templates");
const { kindsOf, templateField } = await import("@shared/client/templates");
const { CLASSIC_ARMY, randomFill } = await import("@shared/engine");
const { seeded } = await import("@shared/engine/testing");

const field = templateField(CLASSIC_ARMY);
const setup = randomFill(field, "a", [], CLASSIC_ARMY, seeded(1));
const kinds = kindsOf(field, "a", setup, CLASSIC_ARMY)!;
const names = () => useTemplates.getState().templates.map((template) => template.name);

describe("templates store", () => {
  beforeEach(() => {
    storage.clear();
    useTemplates.setState({ templates: [] });
  });

  it("saves new templates first and keeps them on this device", () => {
    const { save } = useTemplates.getState();
    save({ name: "  Fortress  ", kinds });
    save({ name: "Bluff", kinds });
    expect(names()).toEqual(["Bluff", "Fortress"]);
    expect(JSON.parse(storage.get("fogline:templates")!).state.templates).toHaveLength(2);
  });

  it("replaces a template saved again under its id, and removes one", () => {
    const { save, remove } = useTemplates.getState();
    const id = save({ name: "Fortress", kinds });
    save({ name: "Bluff", kinds });
    expect(save({ id, name: "Fortress 2", kinds })).toBe(id);
    expect(names()).toEqual(["Fortress 2", "Bluff"]);
    remove(id);
    expect(names()).toEqual(["Bluff"]);
  });

  it("leaves out broken templates when it loads", async () => {
    const good = { id: "a1", name: "Fortress", kinds, updatedAt: 1 };
    const broken = { id: "b2", name: "Half", kinds: kinds.slice(20), updatedAt: 2 };
    storage.set(
      "fogline:templates",
      JSON.stringify({ state: { templates: [broken, good] }, version: 1 }),
    );
    await useTemplates.persist.rehydrate();
    expect(names()).toEqual(["Fortress"]);
  });
});
