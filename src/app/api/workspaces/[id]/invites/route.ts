import { NextResponse } from "next/server";
import { inviteSchema } from "@/lib/schemas";
import { requireWorkspaceMember, AuthError } from "@/lib/auth";
import { db } from "@/lib/db";
import { workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await requireWorkspaceMember(id, ["owner"]);

    const body = await req.json();
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // For now, we use email as a placeholder userId until the invited user signs up.
    // In a full implementation, this would send an invite email and resolve the Clerk userId on acceptance.
    const inviteUserId = parsed.data.email;

    // Check for duplicate
    const [existing] = await db
      .select()
      .from(workspaceMembers)
      .where(
        and(
          eq(workspaceMembers.workspaceId, id),
          eq(workspaceMembers.userId, inviteUserId)
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "User is already a member" },
        { status: 409 }
      );
    }

    const [member] = await db
      .insert(workspaceMembers)
      .values({
        workspaceId: id,
        userId: inviteUserId,
        role: parsed.data.role,
      })
      .returning();

    return NextResponse.json({ member }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
