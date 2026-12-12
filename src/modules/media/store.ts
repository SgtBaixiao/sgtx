import fs from "node:fs/promises";
import path from "node:path";

export interface MediaStore {
  put(key: string, data: Buffer): Promise<void>;
  read(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
}

export class LocalDiskMediaStore implements MediaStore {
  private readonly rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = path.resolve(rootDir);
  }

  private resolveSafePath(key: string): string {
    const normalized = key.replace(/^\/+/, "");
    const resolved = path.resolve(this.rootDir, normalized);
    if (!resolved.startsWith(this.rootDir + path.sep) && resolved !== this.rootDir) {
      throw new Error("Invalid media storage key");
    }
    return resolved;
  }

  async put(key: string, data: Buffer): Promise<void> {
    const target = this.resolveSafePath(key);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, data);
  }

  async read(key: string): Promise<Buffer | null> {
    const target = this.resolveSafePath(key);
    try {
      return await fs.readFile(target);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }
      throw err;
    }
  }

  async delete(key: string): Promise<void> {
    const target = this.resolveSafePath(key);
    try {
      await fs.unlink(target);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        throw err;
      }
    }
  }
}

export function getMediaRootDir(): string {
  return process.env.MEDIA_DIR ?? path.join(process.cwd(), "data", "media");
}

let defaultStore: MediaStore | null = null;

export function getMediaStore(): MediaStore {
  if (!defaultStore) {
    defaultStore = new LocalDiskMediaStore(getMediaRootDir());
  }
  return defaultStore;
}
