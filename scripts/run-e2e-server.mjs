import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, execSync, spawn } from "node:child_process";

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sgtx-e2e-"));
const dbPath = path.join(tempRoot, "db", "sgtx.db");
const mediaDir = path.join(tempRoot, "media");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.mkdirSync(mediaDir, { recursive: true });

const standaloneDir = path.resolve(".next/standalone");
const standaloneStatic = path.join(standaloneDir, ".next", "static");
const buildStatic = path.resolve(".next/static");
if (fs.existsSync(buildStatic)) {
  fs.cpSync(buildStatic, standaloneStatic, { recursive: true });
}
const standalonePublic = path.join(standaloneDir, "public");
const buildPublic = path.resolve("public");
if (fs.existsSync(buildPublic)) {
  fs.cpSync(buildPublic, standalonePublic, { recursive: true });
}

const seedBundle = path.join(standaloneDir, "seed-demo.cjs");
execSync(
  `npx esbuild src/scripts/seed-demo.ts --bundle --platform=node --format=cjs --outfile="${seedBundle}" --external:better-sqlite3 --external:sharp`,
  { stdio: "inherit" }
);

const env = {
  ...process.env,
  DATABASE_PATH: dbPath,
  MEDIA_DIR: mediaDir,
  COOKIE_INSECURE: "true",
  OWNER_USERNAME: "sgtx",
  OWNER_INITIAL_PASSWORD: "sgtx-owner-demo",
  PORT: "3105",
  HOSTNAME: "127.0.0.1",
};

execFileSync("node", [seedBundle], { env, stdio: "inherit" });

const child = spawn("node", [".next/standalone/server.js"], {
  env,
  stdio: "inherit",
});

function shutdown() {
  child.kill();
  fs.rmSync(tempRoot, { recursive: true, force: true });
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
child.on("exit", (code) => {
  fs.rmSync(tempRoot, { recursive: true, force: true });
  process.exit(code ?? 0);
});
