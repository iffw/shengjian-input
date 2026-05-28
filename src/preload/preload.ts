import { contextBridge, ipcRenderer } from "electron";
import type { CleanupMode, VoiceInputResult } from "../main/types.js";

contextBridge.exposeInMainWorld("voiceInput", {
  processAudio: (audio: ArrayBuffer, mimeType: string, mode: CleanupMode) =>
    ipcRenderer.invoke("voice:process", { audio, mimeType, mode }) as Promise<VoiceInputResult>,
  copy: (text: string) => ipcRenderer.invoke("clipboard:copy", text) as Promise<void>,
  onToggleRecording: (callback: () => void) => {
    ipcRenderer.on("shortcut:toggle-recording", callback);
  },
  openEnvHelp: () => ipcRenderer.invoke("app:open-env-help") as Promise<void>
});
