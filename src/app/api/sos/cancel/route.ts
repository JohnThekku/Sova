import { NextResponse } from "next/server";

export async function POST() {
  // Mock handling
  return NextResponse.json({ ok: true, message: "SOS cancelled" });
}
