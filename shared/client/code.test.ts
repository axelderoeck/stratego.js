import { describe, expect, it } from "vitest";
import { parseGameCode } from "./code.ts";

describe("parseGameCode", () => {
  it("accepts a code in any case", () => {
    expect(parseGameCode(" qrstu ")).toBe("QRSTU");
  });

  it("finds the code in an invite link", () => {
    expect(parseGameCode("https://fogline.example/play/ab3de?x=1")).toBe("AB3DE");
  });

  it("refuses codes of the wrong length or with confusable characters", () => {
    expect(parseGameCode("ABCD")).toBeNull();
    expect(parseGameCode("ABCDEF")).toBeNull();
    expect(parseGameCode("ABCD0")).toBeNull();
    expect(parseGameCode("")).toBeNull();
  });
});
