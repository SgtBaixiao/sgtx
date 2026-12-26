import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";

const rootDir = process.cwd();
const standaloneDir = path.join(rootDir, ".next", "standalone");

if (!fs.existsSync(standaloneDir)) {
  console.error("错误：未找到 .next/standalone，请先运行 npm run build。");
  process.exit(1);
}

// 0. 清理可能被 file tracing 误带的本地 data/（生产数据必须走独立 DATA 目录）
const standaloneData = path.join(standaloneDir, "data");
if (fs.existsSync(standaloneData)) {
  fs.rmSync(standaloneData, { recursive: true, force: true });
}

// 1. 复制 .next/static -> .next/standalone/.next/static
const buildStatic = path.join(rootDir, ".next", "static");
const standaloneStatic = path.join(standaloneDir, ".next", "static");
if (fs.existsSync(buildStatic)) {
  fs.rmSync(standaloneStatic, { recursive: true, force: true });
  fs.cpSync(buildStatic, standaloneStatic, { recursive: true });
}

// 2. 复制 public -> .next/standalone/public
const buildPublic = path.join(rootDir, "public");
const standalonePublic = path.join(standaloneDir, "public");
if (fs.existsSync(buildPublic)) {
  fs.rmSync(standalonePublic, { recursive: true, force: true });
  fs.cpSync(buildPublic, standalonePublic, { recursive: true });
}

// 3. 打包生产站主初始化脚本（不包含 seed-demo，避免误用于生产）
const seedOut = path.join(standaloneDir, "seed-owner.cjs");
await esbuild.build({
  entryPoints: [path.join(rootDir, "src", "scripts", "seed-owner.ts")],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: seedOut,
  external: ["better-sqlite3", "sharp"],
});

console.log("Standalone deploy bundle prepared at .next/standalone");
