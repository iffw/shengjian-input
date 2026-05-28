import { app, BrowserWindow, clipboard, globalShortcut, ipcMain, screen, shell } from "electron";
import os from "node:os";
import path from "node:path";
import { assertRealProviderReady, loadAppConfig } from "./config.js";
import {
  hasRequiredStoredConfig,
  mergeStoredConfigIntoEnv,
  readStoredConfig,
  type StoredAppSettings,
  writeStoredConfig
} from "./config-store.js";
import { transcribeAudio } from "./services/asr.js";
import { cleanupTranscript } from "./services/cleanup.js";
import { getCenteredOverlayBounds } from "./overlay.js";
import { getFrontmostAppName, pasteIntoPreviousApp } from "./services/paste.js";
import { DEFAULT_SHORTCUT, normalizeShortcut, shortcutToDisplayText } from "./shortcut.js";
import type { CleanupMode, VoiceInputResult } from "./types.js";

let config = loadAppConfig();
let mainWindow: BrowserWindow | null = null;
let overlayWindow: BrowserWindow | null = null;
let pasteTargetAppName = "";
let activeShortcut = DEFAULT_SHORTCUT;
let storedSettings: StoredAppSettings = {};

app.setPath("userData", path.join(os.homedir(), "Library", "Application Support", "voice-input-mvp"));

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 760,
    height: 680,
    minWidth: 560,
    minHeight: 560,
    title: "声见输入法",
    webPreferences: {
      preload: path.join(app.getAppPath(), "dist", "preload", "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(app.getAppPath(), "dist", "renderer", "index.html"));
}

function createOverlayWindow(): void {
  const bounds = getCenteredOverlayBounds(screen.getPrimaryDisplay().workArea, {
    width: 320,
    height: 96
  });

  overlayWindow = new BrowserWindow({
    ...bounds,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    focusable: false,
    hasShadow: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  overlayWindow.setIgnoreMouseEvents(true);
  overlayWindow.setAlwaysOnTop(true, "screen-saver");
  overlayWindow.loadFile(path.join(app.getAppPath(), "dist", "overlay", "index.html"));
}

app.whenReady().then(() => {
  refreshConfig();

  if (config.provider === "real") {
    assertRealProviderReady(config);
  }

  createWindow();
  createOverlayWindow();

  registerRecordingShortcut();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

function registerRecordingShortcut(): void {
  globalShortcut.unregisterAll();
  activeShortcut = normalizeShortcut(storedSettings.shortcut);
  const registered = globalShortcut.register(activeShortcut, async () => {
    const appName = await getFrontmostAppName();
    if (appName && appName !== "Electron") {
      pasteTargetAppName = appName;
    }
    mainWindow?.webContents.send("shortcut:toggle-recording");
  });

  if (!registered && activeShortcut !== DEFAULT_SHORTCUT) {
    activeShortcut = DEFAULT_SHORTCUT;
    globalShortcut.register(DEFAULT_SHORTCUT, async () => {
      const appName = await getFrontmostAppName();
      if (appName && appName !== "Electron") {
        pasteTargetAppName = appName;
      }
      mainWindow?.webContents.send("shortcut:toggle-recording");
    });
  }
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

ipcMain.handle(
  "voice:process",
  async (
    _event,
    payload: { audio: ArrayBuffer; mimeType: string; mode: CleanupMode }
  ): Promise<VoiceInputResult> => {
    const transcript = await transcribeAudio(Buffer.from(payload.audio), payload.mimeType, config);
    const cleanedText = await cleanupTranscript(transcript, payload.mode, config);

    return {
      transcript,
      cleanedText,
      mode: payload.mode,
      provider: config.provider
    };
  }
);

ipcMain.handle("clipboard:copy", (_event, text: string) => {
  clipboard.writeText(text);
});

ipcMain.handle("clipboard:paste", async (_event, text: string) => {
  clipboard.writeText(text);
  await pasteIntoPreviousApp(pasteTargetAppName);
  pasteTargetAppName = "";
});

ipcMain.handle("paste-target:capture", async () => {
  const appName = await getFrontmostAppName();
  if (appName && appName !== "Electron") {
    pasteTargetAppName = appName;
  }
  return pasteTargetAppName;
});

ipcMain.handle("app:open-env-help", () => {
  shell.openPath(path.join(app.getAppPath(), ".env.example"));
});

ipcMain.handle("recording:set-active", (_event, isActive: boolean) => {
  if (isActive) {
    const bounds = getCenteredOverlayBounds(screen.getPrimaryDisplay().workArea, {
      width: 320,
      height: 96
    });
    overlayWindow?.setBounds(bounds);
    overlayWindow?.showInactive();
  } else {
    overlayWindow?.hide();
  }
});

ipcMain.handle("settings:get", () => {
  return {
    ...storedSettings,
    shortcut: activeShortcut,
    shortcutDisplayText: shortcutToDisplayText(activeShortcut),
    configured: config.provider === "real" && hasRequiredStoredConfig(storedSettings)
  };
});

ipcMain.handle("settings:save", (_event, settings: StoredAppSettings) => {
  settings.shortcut = normalizeShortcut(settings.shortcut);
  writeStoredConfig(app.getPath("userData"), settings);
  refreshConfig();
  assertRealProviderReady(config);
  registerRecordingShortcut();

  return {
    ...storedSettings,
    shortcut: activeShortcut,
    shortcutDisplayText: shortcutToDisplayText(activeShortcut),
    configured: true
  };
});

function refreshConfig(): void {
  storedSettings = readStoredConfig(app.getPath("userData"));
  const mergedEnv = mergeStoredConfigIntoEnv(process.env, storedSettings);
  config = loadAppConfig(mergedEnv, [process.cwd(), app.getPath("userData")]);
}
