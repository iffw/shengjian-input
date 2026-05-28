import { describe, expect, it } from "vitest";
import { loadAppConfig } from "./config.js";

describe("loadAppConfig", () => {
  it("uses mock provider unless real credentials are explicitly enabled", () => {
    const config = loadAppConfig({});

    expect(config.provider).toBe("mock");
    expect(config.deepSeek.model).toBe("deepseek-v4-flash");
  });

  it("enables real providers when requested with required keys", () => {
    const config = loadAppConfig({
      VOICE_MVP_PROVIDER: "real",
      DEEPSEEK_API_KEY: "deepseek-key",
      DOUBAO_ASR_API_KEY: "doubao-api-key"
    });

    expect(config.provider).toBe("real");
    expect(config.deepSeek.apiKey).toBe("deepseek-key");
    expect(config.doubao.apiKey).toBe("doubao-api-key");
  });

  it("keeps legacy Doubao app key settings available", () => {
    const config = loadAppConfig({
      DOUBAO_ASR_APP_ID: "app-id",
      DOUBAO_ASR_ACCESS_TOKEN: "asr-token"
    });

    expect(config.doubao.appId).toBe("app-id");
    expect(config.doubao.accessToken).toBe("asr-token");
  });
});
