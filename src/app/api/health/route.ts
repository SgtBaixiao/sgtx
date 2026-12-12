import { NextResponse } from "next/server";
import { getDbHandle } from "@/db";

export async function GET() {
  const { sqlite } = getDbHandle();
  const journalMode = sqlite.pragma("journal_mode", { simple: true });
  const foreignKeys = sqlite.pragma("foreign_keys", { simple: true });
  const ping = sqlite.prepare("SELECT 1 AS ok").get() as { ok: number };

  return NextResponse.json({
    ok: ping.ok === 1,
    journalMode,
    foreignKeys: foreignKeys === 1,
  });
}
