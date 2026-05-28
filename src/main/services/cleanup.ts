import type { AppConfig } from "../config.js";
import type { ChatMessage, CleanupMode } from "../types.js";

const modeInstructions: Record<CleanupMode, string> = {
  raw: "只返回原文，不做任何整理。",
  light:
    "把语音转写文本整理成自然、准确的中文。删除口头禅，补全标点，修正常见错别字，但不改变原意，不扩写。",
  formal:
    "把语音转写文本整理成正式、清晰、可直接发送或写入文档的中文。允许调整语序和分段，但不改变事实和意图。"
};

export function buildCleanupMessages(text: string, mode: CleanupMode): ChatMessage[] {
  return [
    {
      role: "system",
      content: `${modeInstructions[mode]}只输出整理后的正文，不要解释。`
    },
    {
      role: "user",
      content: text
    }
  ];
}

export async function cleanupTranscript(
  transcript: string,
  mode: CleanupMode,
  config: AppConfig
): Promise<string> {
  if (mode === "raw") return transcript;

  if (config.provider === "mock") {
    return mode === "formal"
      ? "这是 mock 模式下整理后的正式文本。你可以在设置好 API Key 后切换到真实模式。"
      : "这是 mock 模式下轻度整理后的文本。你可以在设置好 API Key 后切换到真实模式。";
  }

  const response = await fetch(config.deepSeek.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.deepSeek.apiKey}`
    },
    body: JSON.stringify({
      model: config.deepSeek.model,
      messages: buildCleanupMessages(transcript, mode),
      temperature: 0.2
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`DeepSeek cleanup request failed: ${response.status} ${detail}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("DeepSeek response did not include cleaned text.");
  }

  return content;
}
