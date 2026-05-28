export type CleanupMode = "raw" | "light" | "formal";

export interface VoiceInputResult {
  transcript: string;
  cleanedText: string;
  mode: CleanupMode;
  provider: "mock" | "real";
}

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}
