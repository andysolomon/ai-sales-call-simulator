import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { scenarios, workspaceMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { NewSessionForm } from "./new-session-form";

export default async function NewSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/auth/login");

  const { id } = await params;

  const [member] = await db
    .select()
    .from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, id), eq(workspaceMembers.userId, userId)))
    .limit(1);

  if (!member) redirect("/onboarding");

  const rows = await db
    .select()
    .from(scenarios)
    .where(eq(scenarios.workspaceId, id))
    .orderBy(scenarios.createdAt);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">New Session</h1>
      {rows.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">
            No scenarios available. Ask a manager to create one first.
          </p>
        </div>
      ) : (
        <NewSessionForm workspaceId={id} scenarios={rows} />
      )}
    </div>
  );
}
