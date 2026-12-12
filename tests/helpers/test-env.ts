import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createDatabaseHandle, type DatabaseHandle } from "@/db";
import { LocalDiskMediaStore, type MediaStore } from "@/modules/media/store";

export interface TestContext {
  rootDir: string;
  dbHandle: DatabaseHandle;
  mediaStore: MediaStore;
  cleanup: () => void;
}

export function createTestContext(): TestContext {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "sgtx-test-"));
  const dbPath = path.join(rootDir, "db", "test.db");
  const mediaDir = path.join(rootDir, "media");
  fs.mkdirSync(mediaDir, { recursive: true });

  const dbHandle = createDatabaseHandle(dbPath);
  const mediaStore = new LocalDiskMediaStore(mediaDir);

  return {
    rootDir,
    dbHandle,
    mediaStore,
    cleanup: () => {
      dbHandle.close();
      fs.rmSync(rootDir, { recursive: true, force: true });
    },
  };
}
