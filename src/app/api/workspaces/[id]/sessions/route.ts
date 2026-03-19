import { NextResponse } from "next/server";
import { createSessionSchema } from "@/lib/schemas";
import { requireWorkspaceMember, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessions, scenarios } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await requireWorkspaceMember(id);

    const rows = await db
      .select()
      .from(sessions)
      .where(eq(sessions.workspaceId, id))
      .orderBy(sessions.createdAt);

    return NextResponse.json({ sessions: rows });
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
    const { id } = await params;
    const { userId } = await requireWorkspaceMember(id);

    const body = await req.json();
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Verify scenario exists in this workspace
    const [scenario] = await db
      .select()
      .from(scenarios)
      .where(
        and(
          eq(scenarios.id, parsed.data.scenarioId),
          eq(scenarios.workspaceId, id)
        )
      )
      .limit(1);

    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }

    const [session] = await db
      .insert(sessions)
      .values({
        workspaceId: id,
        scenarioId: parsed.data.scenarioId,
        userId,
        status: "active",
      })
      .returning();

    return NextResponse.json({ session }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
