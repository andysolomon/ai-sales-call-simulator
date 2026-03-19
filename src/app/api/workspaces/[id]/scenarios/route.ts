import { NextResponse } from "next/server";
import { scenarioSchema } from "@/lib/schemas";
import { requireWorkspaceMember, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { scenarios } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await requireWorkspaceMember(id);

    const rows = await db
      .select()
      .from(scenarios)
      .where(eq(scenarios.workspaceId, id))
      .orderBy(scenarios.createdAt);

    return NextResponse.json({ scenarios: rows });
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
    await requireWorkspaceMember(id, ["owner", "manager"]);

    const body = await req.json();
    const parsed = scenarioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [scenario] = await db
      .insert(scenarios)
      .values({
        workspaceId: id,
        ...parsed.data,
      })
      .returning();

    return NextResponse.json({ scenario }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
