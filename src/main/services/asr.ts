import type { AppConfig } from "../config.js";
import { randomUUID } from "node:crypto";

interface DoubaoUtterance {
  text?: string;
}

interface DoubaoResultShape {
  result?: {
    text?: string;
    utterances?: DoubaoUtterance[];
  };
  resp?: {
    text?: string;
  };
  text?: string;
}

export function extractDoubaoTranscript(payload: DoubaoResultShape): string {
  const utteranceText = payload.result?.utterances
    ?.map((utterance) => utterance.text?.trim())
    .filter((text): text is string => Boolean(text))
    .join("\n");

  return (
    utteranceText ||
    payload.result?.text?.trim() ||
    payload.resp?.text?.trim() ||
    payload.text?.trim() ||
    ""
  );
}

export function describeDoubaoBusinessStatus(headers: Headers) {
  const code = headers.get("X-Api-Status-Code") ?? "";
  return {
    ok: code === "" || code === "20000000",
    code,
    message: headers.get("X-Api-Message") ?? "",
    logId: headers.get("X-Tt-Logid") ?? headers.get("X-Tt-LogId") ?? ""
  };
}

export function buildDoubaoFlashRequest(audio: Buffer, uid: string) {
  return {
    user: {
      uid
    },
    audio: {
      data: audio.toString("base64")
    },
    request: {
      model_name: "bigmodel"
    }
  };
}

export async function transcribeAudio(
  audio: Buffer,
  mimeType: string,
  config: AppConfig
): Promise<string> {
  if (config.provider === "mock") {
    return "这是 mock 模式下的语音转写结果。你可以先验证录音、整理和复制流程。";
  }

  const response = await fetch(config.doubao.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Request-Id": randomUUID(),
      "X-Api-Sequence": "-1",
      ...buildDoubaoAuthHeaders(config)
    },
    body: JSON.stringify(
      buildDoubaoFlashRequest(audio, config.doubao.apiKey || config.doubao.appId || "shengjian-input")
    )
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Doubao ASR request failed: ${response.status} ${detail}`);
  }

  const businessStatus = describeDoubaoBusinessStatus(response.headers);
  const responseText = await response.text();

  if (!businessStatus.ok) {
    throw new Error(
      `Doubao ASR business error: ${businessStatus.code} ${businessStatus.message} logId=${businessStatus.logId} body=${responseText.slice(0, 500)}`
    );
  }

  if (!responseText.trim()) {
    throw new Error(
      `Doubao ASR response body was empty. status=${businessStatus.code || "unknown"} logId=${businessStatus.logId}`
    );
  }

  const payload = JSON.parse(responseText) as DoubaoResultShape;
  const transcript = extractDoubaoTranscript(payload);

  if (!transcript) {
    throw new Error(
      `Doubao ASR response did not include transcript text. body=${responseText.slice(0, 800)}`
    );
  }

  return transcript;
}

function buildDoubaoAuthHeaders(config: AppConfig): Record<string, string> {
  if (config.doubao.apiKey) {
    return {
      "X-Api-Key": config.doubao.apiKey,
      "X-Api-Resource-Id": config.doubao.resourceId
    };
  }

  return {
    "X-Api-App-Key": config.doubao.appId,
    "X-Api-Access-Key": config.doubao.accessToken,
    "X-Api-Resource-Id": config.doubao.resourceId
  };
}
