import { NextResponse } from "next/server";
import { scenarioSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json({ ok: true, scenarios: [] });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = scenarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({ ok: true, scenario: parsed.data }, { status: 201 });
}
