import { copyFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const source = path.join(process.cwd(), ".env");
const targetDir = path.join(os.homedir(), "Library", "Application Support", "voice-input-mvp");
const target = path.join(targetDir, ".env");

if (!existsSync(source)) {
  console.error("没有找到当前项目里的 .env。请先配置 .env 后再运行 npm run install-config。");
  process.exit(1);
}

await mkdir(targetDir, { recursive: true });
await copyFile(source, target);
console.log(`已安装配置到 ${target}`);
