import { NextResponse } from "next/server";
import { turnSchema } from "@/lib/schemas";
import { requireAuth, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessions, sessionTurns } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    const turns = await db
      .select()
      .from(sessionTurns)
      .where(eq(sessionTurns.sessionId, id))
      .orderBy(sessionTurns.turnIndex);

    return NextResponse.json({ turns });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    // Verify session is active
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

    if (session.status === "completed") {
      return NextResponse.json(
        { error: "Session is already completed" },
        { status: 409 }
      );
    }

    const body = await req.json();
    const parsed = turnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Get current turn count for index
    const [{ value: turnCount }] = await db
      .select({ value: count() })
      .from(sessionTurns)
      .where(eq(sessionTurns.sessionId, id));

    const [turn] = await db
      .insert(sessionTurns)
      .values({
        sessionId: id,
        speaker: "rep",
        message: parsed.data.message,
        turnIndex: turnCount,
      })
      .returning();

    return NextResponse.json({ turn }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
