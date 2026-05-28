import { mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const svgPath = path.join(root, "assets", "icon.svg");
const generatedDir = path.join(root, "assets", "generated");
const iconsetDir = path.join(generatedDir, "AppIcon.iconset");
const previewPng = path.join(generatedDir, "icon.svg.png");
const basePng = path.join(generatedDir, "icon-1024.png");
const icnsPath = path.join(root, "assets", "AppIcon.icns");

if (!existsSync(svgPath)) {
  console.error(`没有找到图标源文件：${svgPath}`);
  process.exit(1);
}

await rm(generatedDir, { recursive: true, force: true });
await mkdir(iconsetDir, { recursive: true });

await execFileAsync("qlmanage", ["-t", "-s", "1024", "-o", generatedDir, svgPath]);
if (!existsSync(previewPng)) {
  throw new Error("qlmanage 没有生成 SVG 预览 PNG。");
}

await execFileAsync("sips", ["-s", "format", "png", previewPng, "--out", basePng]);

const sizes = [
  [16, "icon_16x16.png"],
  [32, "icon_16x16@2x.png"],
  [32, "icon_32x32.png"],
  [64, "icon_32x32@2x.png"],
  [128, "icon_128x128.png"],
  [256, "icon_128x128@2x.png"],
  [256, "icon_256x256.png"],
  [512, "icon_256x256@2x.png"],
  [512, "icon_512x512.png"],
  [1024, "icon_512x512@2x.png"]
];

for (const [size, filename] of sizes) {
  await execFileAsync("sips", [
    "-z",
    String(size),
    String(size),
    basePng,
    "--out",
    path.join(iconsetDir, filename)
  ]);
}

await rm(icnsPath, { force: true });
await execFileAsync("iconutil", ["-c", "icns", iconsetDir, "-o", icnsPath]);
console.log(`已生成图标：${icnsPath}`);
