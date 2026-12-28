#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const checks = [];

function check(condition, label, detail = "") {
  if (condition) {
    checks.push(`PASS ${label}`);
  } else {
    errors.push(`FAIL ${label}${detail ? `: ${detail}` : ""}`);
  }
}

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return null;
  const lines = text.split(/\r?\n/);
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  const meta = {};
  for (const line of lines.slice(1, end)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (match) {
      meta[match[1]] = match[2].trim().replace(/^"|"$/g, "");
    }
  }
  return meta;
}

function readZipEntryNames(buffer) {
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("ZIP end-of-central-directory not found");
  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  const entries = new Map();
  for (let i = 0; i < count; i += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error("Invalid ZIP central directory header");
    }
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    entries.set(name, { method, compressedSize, localOffset });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function readZipText(buffer, entry) {
  const nameLength = buffer.readUInt16LE(entry.localOffset + 26);
  const extraLength = buffer.readUInt16LE(entry.localOffset + 28);
  const dataStart = entry.localOffset + 30 + nameLength + extraLength;
  const data = buffer.subarray(dataStart, dataStart + entry.compressedSize);
  if (entry.method === 0) return data.toString("utf8");
  if (entry.method === 8) return zlib.inflateRawSync(data).toString("utf8");
  throw new Error(`Unsupported ZIP compression method: ${entry.method}`);
}

const skillMdPath = path.join(skillDir, "SKILL.md");
check(fs.existsSync(skillMdPath), "SKILL.md exists");
if (!fs.existsSync(skillMdPath)) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const skillMd = fs.readFileSync(skillMdPath, "utf8");
const meta = parseFrontmatter(skillMd);
check(Boolean(meta), "YAML frontmatter parses");
if (meta) {
  check(/^[a-z0-9-]+$/.test(meta.name || ""), "name is hyphen-case", meta.name);
  check(Boolean(meta.description) && meta.description.length <= 1024, "description present and <=1024 chars");
  check(!(meta.description || "").includes("<") && !(meta.description || "").includes(">"), "description has no angle brackets");
  check(/^\d+\.\d+\.\d+$/.test(meta.version || ""), "version is semver", meta.version);
  check(meta.agent_created === "true", "agent_created is true");
}

const required = [
  "README.md",
  "install.ps1",
  "install.sh",
  ".gitignore",
  "LICENSE-NOTES.md",
  "templates/theme.json",
  "templates/README.md",
  "scripts/setup-runtime.js",
  "scripts/runtime.zip",
  "scripts/validate-skill.js",
];
for (const rel of required) {
  check(fs.existsSync(path.join(skillDir, rel)), `required file ${rel}`);
}

const refMatches = [...skillMd.matchAll(/@(references\/[A-Za-z0-9_./-]+\.md)/g)].map((m) => m[1]);
check(refMatches.length > 0, "references are linked from SKILL.md");
for (const rel of refMatches) {
  check(fs.existsSync(path.join(skillDir, rel)), `reference ${rel}`);
}

const themeIndexPath = path.join(skillDir, "templates", "theme.json");
if (fs.existsSync(themeIndexPath)) {
  try {
    const themeIndex = JSON.parse(fs.readFileSync(themeIndexPath, "utf8"));
    check(Boolean(themeIndex.themes), "theme.json has themes map");
    for (const [key, value] of Object.entries(themeIndex.themes || {})) {
      check(
        fs.existsSync(path.join(skillDir, "templates", value.file)),
        `theme file ${key}`,
        value.file
      );
    }
  } catch (error) {
    errors.push(`FAIL theme.json parses: ${error.message}`);
  }
}

const runtimePath = path.join(skillDir, "scripts", "runtime.zip");
if (fs.existsSync(runtimePath)) {
  try {
    const entries = readZipEntryNames(fs.readFileSync(runtimePath));
    const runtimeRequired = [
      "package.json",
      "studio/server.js",
      "schemas/project.schema.json",
      "scripts/lib/motion.js",
      "examples/ai-product-launch/project.json",
      "docs/P4-IMPLEMENTATION.md",
    ];
    for (const rel of runtimeRequired) {
      check(entries.has(rel), `runtime.zip contains ${rel}`);
    }
    if (entries.has("package.json") && meta) {
      const pkg = JSON.parse(readZipText(fs.readFileSync(runtimePath), entries.get("package.json")));
      check(pkg.version === meta.version, "runtime package version matches SKILL.md", `${pkg.version} vs ${meta.version}`);
    }
  } catch (error) {
    errors.push(`FAIL runtime.zip inspection: ${error.message}`);
  }
}

for (const line of checks) console.log(line);
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const line of errors) console.error(line);
  process.exit(1);
}
console.log(`\nOK: keynote-studio-pro ${meta ? meta.version : ""} (${checks.length} checks passed)`);
