import type { CleanupMode } from "../main/types.js";

const recordButton = document.querySelector<HTMLButtonElement>("#recordButton")!;
const recordText = document.querySelector<HTMLSpanElement>("#recordText")!;
const statusText = document.querySelector<HTMLSpanElement>("#statusText")!;
const statusDot = document.querySelector<HTMLSpanElement>("#statusDot")!;
const cleanedText = document.querySelector<HTMLTextAreaElement>("#cleanedText")!;
const transcriptText = document.querySelector<HTMLTextAreaElement>("#transcriptText")!;
const copyCleaned = document.querySelector<HTMLButtonElement>("#copyCleaned")!;
const copyTranscript = document.querySelector<HTMLButtonElement>("#copyTranscript")!;
const modeTabs = Array.from(document.querySelectorAll<HTMLButtonElement>(".mode-tab"));
const settingsButton = document.querySelector<HTMLButtonElement>("#settingsButton")!;
const settingsModal = document.querySelector<HTMLElement>("#settingsModal")!;
const closeSettings = document.querySelector<HTMLButtonElement>("#closeSettings")!;
const saveSettings = document.querySelector<HTMLButtonElement>("#saveSettings")!;
const settingsStatus = document.querySelector<HTMLSpanElement>("#settingsStatus")!;
const deepSeekApiKey = document.querySelector<HTMLInputElement>("#deepSeekApiKey")!;
const deepSeekModel = document.querySelector<HTMLInputElement>("#deepSeekModel")!;
const doubaoApiKey = document.querySelector<HTMLInputElement>("#doubaoApiKey")!;
const doubaoResourceId = document.querySelector<HTMLInputElement>("#doubaoResourceId")!;
const shortcut = document.querySelector<HTMLInputElement>("#shortcut")!;

let mediaRecorder: MediaRecorder | null = null;
let chunks: Blob[] = [];
let mode: CleanupMode = "light";
let recordingMimeType = "";
let isConfigured = false;
const autoPasteEnabled = true;
let shortcutDisplayText = "Command/Ctrl + Shift + Space";

function setStatus(text: string, state: "idle" | "recording" | "busy" | "error" = "idle"): void {
  statusText.textContent = text;
  statusDot.dataset.state = state;
}

function setRecording(isRecording: boolean): void {
  recordButton.classList.toggle("recording", isRecording);
  recordText.textContent = isRecording ? "停止录音" : "开始录音";
}

async function startRecording(): Promise<void> {
  if (!isConfigured) {
    openSettings("请先保存 API 配置。");
    return;
  }

  if (autoPasteEnabled && !document.hasFocus()) {
    await window.voiceInput.capturePasteTarget();
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  chunks = [];
  recordingMimeType = chooseRecordingMimeType();
  mediaRecorder = new MediaRecorder(stream, recordingMimeType ? { mimeType: recordingMimeType } : undefined);

  mediaRecorder.addEventListener("dataavailable", (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });

  mediaRecorder.addEventListener("stop", () => {
    stream.getTracks().forEach((track) => track.stop());
    void processRecording();
  });

  mediaRecorder.start();
  setRecording(true);
  void window.voiceInput.setRecordingActive(true);
  setStatus("正在录音，点击停止后开始转写。", "recording");
}

function chooseRecordingMimeType(): string {
  const candidates = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm"];
  return candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate)) ?? "";
}

function stopRecording(): void {
  mediaRecorder?.stop();
  mediaRecorder = null;
  setRecording(false);
  void window.voiceInput.setRecordingActive(false);
  setStatus("正在转写和整理...", "busy");
}

async function processRecording(): Promise<void> {
  try {
    const blob = new Blob(chunks, { type: recordingMimeType || "audio/webm" });
    const result = await window.voiceInput.processAudio(await blob.arrayBuffer(), blob.type, mode);
    cleanedText.value = result.cleanedText;
    transcriptText.value = result.transcript;
    if (autoPasteEnabled) {
      await window.voiceInput.paste(result.cleanedText);
    } else {
      await window.voiceInput.copy(result.cleanedText);
    }
    setStatus(
      result.provider === "mock"
        ? autoPasteEnabled
          ? "已完成并尝试粘贴。当前是 mock 模式。"
          : "已完成并复制。当前是 mock 模式。"
        : autoPasteEnabled
          ? "已完成并尝试粘贴。"
          : "已完成并复制，可直接粘贴。",
      "idle"
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus(message, "error");
  }
}

async function toggleRecording(): Promise<void> {
  if (mediaRecorder?.state === "recording") {
    stopRecording();
    return;
  }

  try {
    await startRecording();
  } catch (error) {
    void window.voiceInput.setRecordingActive(false);
    const message = error instanceof Error ? error.message : String(error);
    setStatus(`无法访问麦克风：${message}`, "error");
  }
}

recordButton.addEventListener("click", () => void toggleRecording());
window.voiceInput.onToggleRecording(() => void toggleRecording());

modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    mode = tab.dataset.mode as CleanupMode;
    modeTabs.forEach((item) => item.classList.toggle("active", item === tab));
  });
});

copyCleaned.addEventListener("click", () => void window.voiceInput.copy(cleanedText.value));
copyTranscript.addEventListener("click", () => void window.voiceInput.copy(transcriptText.value));
settingsButton.addEventListener("click", () => openSettings());
closeSettings.addEventListener("click", () => {
  if (isConfigured) {
    closeSettingsModal();
  } else {
    settingsStatus.textContent = "请先保存 API 配置。";
  }
});
settingsModal.addEventListener("click", (event) => {
  if (event.target === settingsModal && isConfigured) {
    closeSettingsModal();
  }
});
saveSettings.addEventListener("click", () => void saveAppSettings());

void loadAppSettings();

function openSettings(message = ""): void {
  settingsModal.classList.remove("hidden");
  settingsStatus.textContent = message;
  deepSeekApiKey.focus();
}

function closeSettingsModal(): void {
  settingsModal.classList.add("hidden");
}

async function loadAppSettings(): Promise<void> {
  try {
    const settings = await window.voiceInput.getSettings();
    isConfigured = settings.configured;
    shortcutDisplayText = settings.shortcutDisplayText ?? shortcutDisplayText;
    deepSeekApiKey.value = settings.deepSeekApiKey ?? "";
    deepSeekModel.value = settings.deepSeekModel ?? "deepseek-v4-flash";
    doubaoApiKey.value = settings.doubaoApiKey ?? "";
    doubaoResourceId.value = settings.doubaoResourceId ?? "volc.bigasr.auc_turbo";
    shortcut.value = settings.shortcut ?? "CommandOrControl+Shift+Space";

    if (!isConfigured) {
      openSettings("首次使用请填写 API Key。");
      setStatus("需要先完成模型配置。", "error");
    } else {
      setReadyStatus();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus(message, "error");
  }
}

async function saveAppSettings(): Promise<void> {
  settingsStatus.textContent = "正在保存...";

  try {
    const result = await window.voiceInput.saveSettings({
      deepSeekApiKey: deepSeekApiKey.value.trim(),
      deepSeekModel: deepSeekModel.value.trim() || "deepseek-v4-flash",
      doubaoApiKey: doubaoApiKey.value.trim(),
      doubaoResourceId: doubaoResourceId.value.trim() || "volc.bigasr.auc_turbo",
      shortcut: shortcut.value.trim() || "CommandOrControl+Shift+Space"
    });
    isConfigured = result.configured;
    shortcutDisplayText = result.shortcutDisplayText ?? shortcutDisplayText;
    settingsStatus.textContent = "已保存";
    setReadyStatus();
    window.setTimeout(() => closeSettingsModal(), 450);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    settingsStatus.textContent = message;
  }
}

function setReadyStatus(): void {
  setStatus(`准备就绪。也可以按 ${shortcutDisplayText}。`, "idle");
}
