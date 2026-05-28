import { describe, expect, it } from "vitest";
import { mergeStoredConfigIntoEnv, serializeConfigFile } from "./config-store.js";

describe("mergeStoredConfigIntoEnv", () => {
  it("lets app settings override env values", () => {
    const env = mergeStoredConfigIntoEnv(
      {
        VOICE_MVP_PROVIDER: "mock",
        DEEPSEEK_API_KEY: "env-deepseek",
        DOUBAO_ASR_API_KEY: "env-doubao"
      },
      {
        deepSeekApiKey: "stored-deepseek",
        doubaoApiKey: "stored-doubao",
        deepSeekModel: "deepseek-v4-flash",
        shortcut: "CommandOrControl+Shift+Space"
      }
    );

    expect(env.VOICE_MVP_PROVIDER).toBe("real");
    expect(env.DEEPSEEK_API_KEY).toBe("stored-deepseek");
    expect(env.DOUBAO_ASR_API_KEY).toBe("stored-doubao");
  });
});

describe("serializeConfigFile", () => {
  it("keeps only user-editable app settings", () => {
    const serialized = serializeConfigFile({
      deepSeekApiKey: "deepseek",
      doubaoApiKey: "doubao",
      deepSeekModel: "deepseek-v4-flash",
      doubaoResourceId: "volc.bigasr.auc_turbo",
      shortcut: "CommandOrControl+Option+V"
    });

    expect(JSON.parse(serialized)).toEqual({
      deepSeekApiKey: "deepseek",
      doubaoApiKey: "doubao",
      deepSeekModel: "deepseek-v4-flash",
      doubaoResourceId: "volc.bigasr.auc_turbo",
      shortcut: "CommandOrControl+Option+V"
    });
  });
});
