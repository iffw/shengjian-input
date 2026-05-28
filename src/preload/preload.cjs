const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("voiceInput", {
  processAudio: (audio, mimeType, mode) =>
    ipcRenderer.invoke("voice:process", { audio, mimeType, mode }),
  copy: (text) => ipcRenderer.invoke("clipboard:copy", text),
  paste: (text) => ipcRenderer.invoke("clipboard:paste", text),
  capturePasteTarget: () => ipcRenderer.invoke("paste-target:capture"),
  setRecordingActive: (isActive) => ipcRenderer.invoke("recording:set-active", isActive),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (settings) => ipcRenderer.invoke("settings:save", settings),
  onToggleRecording: (callback) => {
    ipcRenderer.on("shortcut:toggle-recording", callback);
  },
  openEnvHelp: () => ipcRenderer.invoke("app:open-env-help")
});
