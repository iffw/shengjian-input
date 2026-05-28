import type { CleanupMode, VoiceInputResult } from "../main/types.js";

declare global {
  interface Window {
    voiceInput: {
      processAudio: (
        audio: ArrayBuffer,
        mimeType: string,
        mode: CleanupMode
      ) => Promise<VoiceInputResult>;
      copy: (text: string) => Promise<void>;
      paste: (text: string) => Promise<void>;
      capturePasteTarget: () => Promise<string>;
      setRecordingActive: (isActive: boolean) => Promise<void>;
      getSettings: () => Promise<{
        deepSeekApiKey?: string;
        deepSeekModel?: string;
        doubaoApiKey?: string;
        doubaoResourceId?: string;
        shortcut?: string;
        shortcutDisplayText?: string;
        configured: boolean;
      }>;
      saveSettings: (settings: {
        deepSeekApiKey: string;
        deepSeekModel: string;
        doubaoApiKey: string;
        doubaoResourceId: string;
        shortcut: string;
      }) => Promise<{ configured: boolean; shortcut?: string; shortcutDisplayText?: string }>;
      onToggleRecording: (callback: () => void) => void;
      openEnvHelp: () => Promise<void>;
    };
  }
}

export {};
