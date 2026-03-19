import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ ok: true, checkoutUrl: "" }, { status: 200 });
}
