import { describe, expect, it } from "vitest";
import { getCenteredOverlayBounds } from "./overlay.js";

describe("getCenteredOverlayBounds", () => {
  it("centers the overlay in the work area", () => {
    const bounds = getCenteredOverlayBounds(
      { x: 0, y: 24, width: 1440, height: 876 },
      { width: 320, height: 96 }
    );

    expect(bounds).toEqual({
      x: 560,
      y: 414,
      width: 320,
      height: 96
    });
  });
});
