import { describe, expect, it } from "vitest";
import {
  buildDoubaoFlashRequest,
  describeDoubaoBusinessStatus,
  extractDoubaoTranscript
} from "./services/asr.js";

describe("extractDoubaoTranscript", () => {
  it("prefers utterance text when available", () => {
    const text = extractDoubaoTranscript({
      result: {
        utterances: [{ text: "今天先做一个 MVP。" }, { text: "之后再补全局快捷键。" }]
      }
    });

    expect(text).toBe("今天先做一个 MVP。\n之后再补全局快捷键。");
  });

  it("falls back to top level result text", () => {
    const text = extractDoubaoTranscript({
      result: {
        text: "这是一段原始转写。"
      }
    });

    expect(text).toBe("这是一段原始转写。");
  });

  it("also supports legacy resp text", () => {
    const text = extractDoubaoTranscript({
      resp: {
        text: "这是旧格式里的识别文本。"
      }
    });

    expect(text).toBe("这是旧格式里的识别文本。");
  });

  it("builds the Doubao flash request with base64 audio data", () => {
    const request = buildDoubaoFlashRequest(Buffer.from("audio"), "api-key");

    expect(request).toEqual({
      user: { uid: "api-key" },
      audio: { data: "YXVkaW8=" },
      request: { model_name: "bigmodel" }
    });
  });

  it("describes Doubao business errors from response headers", () => {
    const status = describeDoubaoBusinessStatus(new Headers({
      "X-Api-Status-Code": "45000151",
      "X-Api-Message": "audio format invalid",
      "X-Tt-Logid": "log-123"
    }));

    expect(status).toEqual({
      ok: false,
      code: "45000151",
      message: "audio format invalid",
      logId: "log-123"
    });
  });
});
