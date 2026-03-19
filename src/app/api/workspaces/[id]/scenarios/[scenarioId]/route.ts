import { NextResponse } from "next/server";
import { updateScenarioSchema } from "@/lib/schemas";
import { requireWorkspaceMember, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { scenarios } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; scenarioId: string }> }
) {
  try {
    const { id, scenarioId } = await params;
    await requireWorkspaceMember(id);

    const [scenario] = await db
      .select()
      .from(scenarios)
      .where(
        and(eq(scenarios.id, scenarioId), eq(scenarios.workspaceId, id))
      )
      .limit(1);

    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ scenario });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; scenarioId: string }> }
) {
  try {
    const { id, scenarioId } = await params;
    await requireWorkspaceMember(id, ["owner", "manager"]);

    const body = await req.json();
    const parsed = updateScenarioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(scenarios)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(
        and(eq(scenarios.id, scenarioId), eq(scenarios.workspaceId, id))
      )
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ scenario: updated });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; scenarioId: string }> }
) {
  try {
    const { id, scenarioId } = await params;
    await requireWorkspaceMember(id, ["owner", "manager"]);

    const [deleted] = await db
      .delete(scenarios)
      .where(
        and(eq(scenarios.id, scenarioId), eq(scenarios.workspaceId, id))
      )
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
