import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export function buildMacPasteScript(): string {
  return [
    "tell application \"System Events\"",
    "  keystroke tab using command down",
    "  delay 0.15",
    "  keystroke \"v\" using command down",
    "end tell"
  ].join("\n");
}

export function buildMacTargetedPasteScript(bundleId: string): string {
  const escapedBundleId = bundleId.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"");
  return [
    `tell application id "${escapedBundleId}" to activate`,
    "delay 0.2",
    "tell application \"System Events\"",
    "  keystroke \"v\" using command down",
    "end tell"
  ].join("\n");
}

export async function getFrontmostAppName(): Promise<string> {
  if (process.platform !== "darwin") return "";

  const { stdout } = await execFileAsync("osascript", [
    "-e",
    [
      "tell application \"System Events\"",
      "  set frontApp to first application process whose frontmost is true",
      "  return bundle identifier of frontApp",
      "end tell"
    ].join("\n")
  ]);

  return stdout.trim();
}

export async function pasteIntoPreviousApp(targetAppName?: string): Promise<void> {
  if (process.platform !== "darwin") {
    throw new Error("自动粘贴目前只支持 macOS。");
  }

  const script = targetAppName ? buildMacTargetedPasteScript(targetAppName) : buildMacPasteScript();
  await execFileAsync("osascript", ["-e", script]);
}
