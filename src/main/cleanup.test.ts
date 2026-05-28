import { describe, expect, it } from "vitest";
import { buildCleanupMessages } from "./services/cleanup.js";

describe("buildCleanupMessages", () => {
  it("keeps light cleanup constrained to meaning-preserving edits", () => {
    const messages = buildCleanupMessages("呃今天我们先做个 MVP", "light");

    expect(messages[0].content).toContain("不改变原意");
    expect(messages[1].content).toContain("呃今天我们先做个 MVP");
  });

  it("uses a more formal instruction for formal mode", () => {
    const messages = buildCleanupMessages("帮我写一下这个方案", "formal");

    expect(messages[0].content).toContain("正式");
    expect(messages[1].content).toContain("帮我写一下这个方案");
  });
});
