import { rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const appPath = path.join(root, "release", "声见输入法.app");
const dmgPath = path.join(root, "release", "ShengJianInput-0.1.0-arm64.dmg");

await rm(dmgPath, { force: true });
await execFileAsync("hdiutil", [
  "create",
  "-volname",
  "声见输入法",
  "-srcfolder",
  appPath,
  "-ov",
  "-format",
  "UDZO",
  dmgPath
]);

console.log(`已生成安装包：${dmgPath}`);
