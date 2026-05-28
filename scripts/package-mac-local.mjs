import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const releaseDir = path.join(root, "release");
const appPath = path.join(releaseDir, "声见输入法.app");
const electronApp = path.join(root, "node_modules", "electron", "dist", "Electron.app");
const resourcesApp = path.join(appPath, "Contents", "Resources", "app");
const iconPath = path.join(root, "assets", "AppIcon.icns");

if (!existsSync(electronApp)) {
  console.error("没有找到本地 Electron.app。请先运行 npm install。");
  process.exit(1);
}

await rm(releaseDir, { recursive: true, force: true });
await mkdir(releaseDir, { recursive: true });
await execFileAsync("ditto", [electronApp, appPath]);
await mkdir(resourcesApp, { recursive: true });
await cp(path.join(root, "dist"), path.join(resourcesApp, "dist"), { recursive: true });
await cp(path.join(root, "package.json"), path.join(resourcesApp, "package.json"));
if (existsSync(iconPath)) {
  await cp(iconPath, path.join(appPath, "Contents", "Resources", "AppIcon.icns"));
}

const plistPath = path.join(appPath, "Contents", "Info.plist");
await execFileAsync("/usr/libexec/PlistBuddy", [
  "-c",
  "Set :CFBundleName 声见输入法",
  plistPath
]);
await execFileAsync("/usr/libexec/PlistBuddy", [
  "-c",
  "Set :CFBundleDisplayName 声见输入法",
  plistPath
]);
await execFileAsync("/usr/libexec/PlistBuddy", [
  "-c",
  "Set :CFBundleIdentifier com.flychen.shengjianinput",
  plistPath
]);
await execFileAsync("/usr/libexec/PlistBuddy", [
  "-c",
  "Set :CFBundleIconFile AppIcon",
  plistPath
]);

await writeFile(
  path.join(releaseDir, "README.txt"),
  [
    "声见输入法",
    "",
    "首次打开后，请在右上角设置中填写 DeepSeek 和豆包语音识别 API Key。",
    "",
    "自动粘贴需要在 macOS 系统设置中授予辅助功能权限。"
  ].join("\n")
);

console.log(`已生成应用：${appPath}`);
