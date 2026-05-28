import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const electron = require("electron");
const appRoot = path.resolve(import.meta.dirname, "..");

const child = spawn(electron, [appRoot], {
  cwd: appRoot,
  stdio: "inherit"
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
