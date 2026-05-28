import { cp, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const rendererOut = path.join(root, "dist", "renderer");
const preloadOut = path.join(root, "dist", "preload");
const overlayOut = path.join(root, "dist", "overlay");

await mkdir(rendererOut, { recursive: true });
await mkdir(preloadOut, { recursive: true });
await mkdir(overlayOut, { recursive: true });
await cp(path.join(root, "src", "renderer", "index.html"), path.join(rendererOut, "index.html"));
await cp(path.join(root, "src", "renderer", "styles.css"), path.join(rendererOut, "styles.css"));
await cp(path.join(root, "src", "preload", "preload.cjs"), path.join(preloadOut, "preload.cjs"));
await cp(path.join(root, "src", "overlay", "index.html"), path.join(overlayOut, "index.html"));
await cp(path.join(root, "src", "overlay", "styles.css"), path.join(overlayOut, "styles.css"));
