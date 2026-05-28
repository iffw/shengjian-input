import { describe, expect, it } from "vitest";
import { normalizeShortcut, shortcutToDisplayText } from "./shortcut.js";

describe("normalizeShortcut", () => {
  it("uses the default shortcut for empty values", () => {
    expect(normalizeShortcut("")).toBe("CommandOrControl+Shift+Space");
  });

  it("normalizes common user-facing names", () => {
    expect(normalizeShortcut("command + option + v")).toBe("CommandOrControl+Alt+V");
  });
});

describe("shortcutToDisplayText", () => {
  it("renders Electron accelerators for users", () => {
    expect(shortcutToDisplayText("CommandOrControl+Shift+Space")).toBe("Command/Ctrl + Shift + Space");
  });
});
