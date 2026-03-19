import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { workspaceMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import type { Role } from "@/types/domain";

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new AuthError("Unauthorized", 401);
  }
  return userId;
}

export async function requireWorkspaceMember(
  workspaceId: string,
  requiredRoles?: Role[]
) {
  const userId = await requireAuth();

  const [member] = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.userId, userId)
      )
    )
    .limit(1);

  if (!member) {
    throw new AuthError("Not a workspace member", 403);
  }

  if (requiredRoles && !requiredRoles.includes(member.role as Role)) {
    throw new AuthError("Insufficient permissions", 403);
  }

  return { userId, member };
}

export class AuthError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}
