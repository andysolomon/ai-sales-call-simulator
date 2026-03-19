import { NextResponse } from "next/server";
import { createWorkspaceSchema } from "@/lib/schemas";
import { requireAuth, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { workspaces, workspaceMembers } from "@/lib/db/schema";

export async function POST(req: Request) {
  try {
    const userId = await requireAuth();
    const body = await req.json();
    const parsed = createWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [workspace] = await db
      .insert(workspaces)
      .values({ name: parsed.data.name })
      .returning();

    await db.insert(workspaceMembers).values({
      workspaceId: workspace.id,
      userId,
      role: "owner",
    });

    return NextResponse.json({ workspace }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
