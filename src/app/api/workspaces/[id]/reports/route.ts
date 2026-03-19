import { NextResponse } from "next/server";
import { requireWorkspaceMember, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessions, sessionScores, scenarios } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await requireWorkspaceMember(id, ["owner", "manager"]);

    const url = new URL(req.url);
    const repUserId = url.searchParams.get("repUserId");

    const conditions = [eq(sessions.workspaceId, id)];
    if (repUserId) {
      conditions.push(eq(sessions.userId, repUserId));
    }

    const rows = await db
      .select({
        sessionId: sessions.id,
        userId: sessions.userId,
        scenarioName: scenarios.name,
        completedAt: sessions.completedAt,
        objectionScore: sessionScores.objectionScore,
        outcomeScore: sessionScores.outcomeScore,
        finalScore: sessionScores.finalScore,
        coachNotes: sessionScores.coachNotes,
        confidence: sessionScores.confidence,
      })
      .from(sessions)
      .innerJoin(sessionScores, eq(sessions.id, sessionScores.sessionId))
      .innerJoin(scenarios, eq(sessions.scenarioId, scenarios.id))
      .where(and(...conditions))
      .orderBy(sessions.completedAt);

    return NextResponse.json({ reports: rows });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
