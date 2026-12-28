#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const archive = path.join(scriptDir, "runtime.zip");
const args = process.argv.slice(2);
const force = args.includes("--force") || args.includes("-f") || process.env.KSP_FORCE === "1";
const positional = args.filter((arg) => arg !== "--force" && arg !== "-f");
const defaultTarget = path.join(process.cwd(), ".keynote-studio-pro-runtime");
const target = path.resolve(positional[0] || process.env.KSP_RUNTIME_DIR || defaultTarget);

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { stdio: "pipe", encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} failed (${result.status}): ${(result.stderr || result.stdout || "").slice(-800)}`);
  }
  return result;
}

function extracted() {
  return fs.existsSync(path.join(target, "package.json")) && fs.existsSync(path.join(target, "studio", "server.js"));
}

function readRuntimeVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(target, "package.json"), "utf8"));
    return pkg.version || "unknown";
  } catch {
    return "unknown";
  }
}

function unzip() {
  if (force && fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
  if (extracted()) return false;
  fs.mkdirSync(target, { recursive: true });
  const attempts = [];
  if (process.platform === "win32") {
    attempts.push(["tar", ["-xf", archive, "-C", target]]);
    attempts.push([
      "powershell",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `Expand-Archive -LiteralPath '${archive.replaceAll("'", "''")}' -DestinationPath '${target.replaceAll("'", "''")}' -Force`,
      ],
    ]);
  } else {
    attempts.push(["unzip", ["-q", archive, "-d", target]]);
    attempts.push(["python3", ["-m", "zipfile", "-e", archive, target]]);
  }
  attempts.push(["python", ["-m", "zipfile", "-e", archive, target]]);
  const failures = [];
  for (const [command, commandArgs] of attempts) {
    try {
      run(command, commandArgs);
      if (extracted()) return true;
      failures.push(`${command}: archive extracted but package.json/studio/server.js missing`);
    } catch (error) {
      failures.push(`${command}: ${error.message}`);
    }
  }
  throw new Error(`Unable to extract runtime.zip.\n${failures.join("\n")}`);
}

if (!fs.existsSync(archive)) {
  console.error(`runtime.zip not found: ${archive}`);
  process.exit(1);
}

try {
  const didExtract = unzip();
  console.log("KEYNOTE STUDIO PRO runtime ready");
  console.log(`RUNTIME_DIR=${target}`);
  console.log(`RUNTIME_VERSION=${readRuntimeVersion()}`);
  console.log(didExtract ? "EXTRACTED=new" : "EXTRACTED=existing (use --force to refresh)");
  console.log("");
  console.log("Next:");
  console.log(`  cd "${target}"`);
  console.log("  npm install");
  console.log("  npm run studio");
  console.log("");
  console.log("Requirements: Node.js 20+, FFmpeg/FFprobe, Chromium.");
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
