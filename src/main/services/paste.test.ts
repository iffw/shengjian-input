import { describe, expect, it } from "vitest";
import { buildMacPasteScript, buildMacTargetedPasteScript } from "./paste.js";

describe("buildMacPasteScript", () => {
  it("activates the previous app before pressing command-v", () => {
    const script = buildMacPasteScript();

    expect(script).toContain("keystroke tab using command down");
    expect(script).toContain("keystroke \"v\" using command down");
  });
});

describe("buildMacTargetedPasteScript", () => {
  it("activates a captured bundle id before pressing command-v", () => {
    const script = buildMacTargetedPasteScript("com.sublimetext.4");

    expect(script).toContain("tell application id \"com.sublimetext.4\" to activate");
    expect(script).toContain("keystroke \"v\" using command down");
    expect(script).not.toContain("keystroke tab using command down");
  });
});
