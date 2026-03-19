import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sessions, scenarios, sessionScores, workspaceMembers } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

export default async function ReportsPage({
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
    .select({
      sessionId: sessions.id,
      userId: sessions.userId,
      scenarioName: scenarios.name,
      completedAt: sessions.completedAt,
      objectionScore: sessionScores.objectionScore,
      outcomeScore: sessionScores.outcomeScore,
      finalScore: sessionScores.finalScore,
    })
    .from(sessions)
    .innerJoin(sessionScores, eq(sessions.id, sessionScores.sessionId))
    .innerJoin(scenarios, eq(sessions.scenarioId, scenarios.id))
    .where(eq(sessions.workspaceId, id))
    .orderBy(desc(sessions.completedAt));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Reports</h1>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">
            No scored sessions yet. Complete a session to see reports.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border">
          <div className="grid grid-cols-6 gap-4 border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Scenario</span>
            <span>Rep</span>
            <span>Date</span>
            <span>Objection</span>
            <span>Outcome</span>
            <span>Final</span>
          </div>
          {rows.map((r) => (
            <a
              key={r.sessionId}
              href={`/workspace/${id}/sessions/${r.sessionId}`}
              className="grid grid-cols-6 gap-4 px-4 py-3 text-sm hover:bg-accent/50 transition-colors"
            >
              <span className="font-medium">{r.scenarioName}</span>
              <span className="text-muted-foreground">{r.userId.slice(0, 8)}...</span>
              <span className="text-muted-foreground">
                {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : "—"}
              </span>
              <span>{r.objectionScore}</span>
              <span>{r.outcomeScore}</span>
              <span className="font-medium">{r.finalScore}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
