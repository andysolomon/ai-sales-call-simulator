import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      ok: true,
      score: {
        objectionScore: 0,
        outcomeScore: 0,
        finalScore: 0,
        coachNotes: "Scoring stub",
        confidence: 0,
      },
    },
    { status: 200 },
  );
}
