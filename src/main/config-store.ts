import fs from "node:fs";
import path from "node:path";

export interface StoredAppSettings {
  deepSeekApiKey?: string;
  deepSeekModel?: string;
  doubaoApiKey?: string;
  doubaoResourceId?: string;
  shortcut?: string;
}

type Env = Record<string, string | undefined>;

export function getConfigFilePath(userDataPath: string): string {
  return path.join(userDataPath, "config.json");
}

export function readStoredConfig(userDataPath: string): StoredAppSettings {
  const filePath = getConfigFilePath(userDataPath);
  if (!fs.existsSync(filePath)) return {};

  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as StoredAppSettings;
  return {
    deepSeekApiKey: parsed.deepSeekApiKey ?? "",
    deepSeekModel: parsed.deepSeekModel ?? "deepseek-v4-flash",
    doubaoApiKey: parsed.doubaoApiKey ?? "",
    doubaoResourceId: parsed.doubaoResourceId ?? "volc.bigasr.auc_turbo",
    shortcut: parsed.shortcut ?? "CommandOrControl+Shift+Space"
  };
}

export function writeStoredConfig(userDataPath: string, settings: StoredAppSettings): void {
  fs.mkdirSync(userDataPath, { recursive: true });
  fs.writeFileSync(getConfigFilePath(userDataPath), serializeConfigFile(settings));
}

export function serializeConfigFile(settings: StoredAppSettings): string {
  return `${JSON.stringify(
    {
      deepSeekApiKey: settings.deepSeekApiKey ?? "",
      doubaoApiKey: settings.doubaoApiKey ?? "",
      deepSeekModel: settings.deepSeekModel ?? "deepseek-v4-flash",
      doubaoResourceId: settings.doubaoResourceId ?? "volc.bigasr.auc_turbo",
      shortcut: settings.shortcut ?? "CommandOrControl+Shift+Space"
    },
    null,
    2
  )}\n`;
}

export function mergeStoredConfigIntoEnv(env: Env, settings: StoredAppSettings): Env {
  const hasStoredKeys = Boolean(settings.deepSeekApiKey && settings.doubaoApiKey);
  if (!hasStoredKeys) return env;

  return {
    ...env,
    VOICE_MVP_PROVIDER: "real",
    DEEPSEEK_API_KEY: settings.deepSeekApiKey,
    DEEPSEEK_MODEL: settings.deepSeekModel ?? "deepseek-v4-flash",
    DOUBAO_ASR_API_KEY: settings.doubaoApiKey,
    DOUBAO_ASR_RESOURCE_ID: settings.doubaoResourceId ?? "volc.bigasr.auc_turbo"
  };
}

export function hasRequiredStoredConfig(settings: StoredAppSettings): boolean {
  return Boolean(settings.deepSeekApiKey && settings.doubaoApiKey);
}
