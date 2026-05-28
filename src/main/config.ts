export interface AppConfig {
  provider: "mock" | "real";
  deepSeek: {
    apiKey: string;
    model: string;
    apiUrl: string;
  };
  doubao: {
    apiUrl: string;
    apiKey: string;
    appId: string;
    accessToken: string;
    resourceId: string;
  };
}

type Env = Record<string, string | undefined>;

export function loadAppConfig(env: Env = process.env, envPaths: string[] = [process.cwd()]): AppConfig {
  const fileEnv = env === process.env ? readDotEnvFiles(envPaths) : {};
  const mergedEnv = { ...fileEnv, ...env };
  const provider = mergedEnv.VOICE_MVP_PROVIDER === "real" ? "real" : "mock";

  return {
    provider,
    deepSeek: {
      apiKey: mergedEnv.DEEPSEEK_API_KEY ?? "",
      model: mergedEnv.DEEPSEEK_MODEL ?? "deepseek-v4-flash",
      apiUrl: mergedEnv.DEEPSEEK_API_URL ?? "https://api.deepseek.com/chat/completions"
    },
    doubao: {
      apiUrl:
        mergedEnv.DOUBAO_ASR_API_URL ??
        "https://openspeech.bytedance.com/api/v3/auc/bigmodel/recognize/flash",
      apiKey: mergedEnv.DOUBAO_ASR_API_KEY ?? "",
      appId: mergedEnv.DOUBAO_ASR_APP_ID ?? "",
      accessToken: mergedEnv.DOUBAO_ASR_ACCESS_TOKEN ?? "",
      resourceId: mergedEnv.DOUBAO_ASR_RESOURCE_ID ?? "volc.bigasr.auc_turbo"
    }
  };
}

function readDotEnvFiles(directories: string[]): Env {
  return directories.reduce<Env>((values, directory) => {
    return { ...values, ...readDotEnv(directory) };
  }, {});
}

function readDotEnv(directory: string): Env {
  const envPath = path.join(directory, ".env");
  if (!fs.existsSync(envPath)) return {};

  return Object.fromEntries(
    fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        const key = line.slice(0, index).trim();
        const value = line.slice(index + 1).trim().replace(/^["']|["']$/g, "");
        return [key, value];
      })
  );
}

export function assertRealProviderReady(config: AppConfig): void {
  const missing: string[] = [];

  if (!config.deepSeek.apiKey) missing.push("DEEPSEEK_API_KEY");
  if (!config.doubao.apiKey && (!config.doubao.appId || !config.doubao.accessToken)) {
    missing.push("DOUBAO_ASR_API_KEY");
  }

  if (missing.length > 0) {
    throw new Error(`Real provider is missing required settings: ${missing.join(", ")}`);
  }
}
import fs from "node:fs";
import path from "node:path";
