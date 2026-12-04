import { describe, expect, it } from "vitest";
import { versionAction } from "./update";

describe("versionAction", () => {
  it("carries on when the versions match", () => {
    expect(versionAction("1.2.0", "1.2.0", null)).toBe("ok");
  });

  it("reloads once for a new server version", () => {
    expect(versionAction("1.3.0", "1.2.0", null)).toBe("reload");
    expect(versionAction("1.3.0", "1.2.0", "1.2.5")).toBe("reload");
  });

  it("does not reload twice for the same server version", () => {
    expect(versionAction("1.3.0", "1.2.0", "1.3.0")).toBe("stale");
  });
});
