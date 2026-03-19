import { NextResponse } from "next/server";
import { requireAuth, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessions, sessionScores, sessionTurns } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { scoreSession } from "@/lib/ai/scorer";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    const [score] = await db
      .select()
      .from(sessionScores)
      .where(eq(sessionScores.sessionId, id))
      .limit(1);

    if (!score) {
      return NextResponse.json(
        { error: "No score found for this session" },
        { status: 404 }
      );
    }

    return NextResponse.json({ score });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    // Check if already scored (idempotent)
    const [existing] = await db
      .select()
      .from(sessionScores)
      .where(eq(sessionScores.sessionId, id))
      .limit(1);

    if (existing) {
      return NextResponse.json({ score: existing });
    }

    // Verify session is completed
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id))
      .limit(1);

    if (!session) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    if (session.status !== "completed") {
      return NextResponse.json(
        { error: "Session must be completed before scoring" },
        { status: 400 }
      );
    }

    // Get turns for scoring
    const turns = await db
      .select()
      .from(sessionTurns)
      .where(eq(sessionTurns.sessionId, id))
      .orderBy(sessionTurns.turnIndex);

    if (turns.length === 0) {
      return NextResponse.json(
        { error: "No turns to score" },
        { status: 400 }
      );
    }

    // Score with AI
    const result = await scoreSession(turns);

    const [score] = await db
      .insert(sessionScores)
      .values({
        sessionId: id,
        objectionScore: result.objectionScore,
        outcomeScore: result.outcomeScore,
        finalScore: result.finalScore,
        coachNotes: result.coachNotes,
        confidence: result.confidence,
      })
      .returning();

    return NextResponse.json({ score }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
