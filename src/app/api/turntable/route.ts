import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { getTurntableSlots } from "@/modules/turntable";

export async function GET() {
  return NextResponse.json({ slots: getTurntableSlots(getDb()) });
}
