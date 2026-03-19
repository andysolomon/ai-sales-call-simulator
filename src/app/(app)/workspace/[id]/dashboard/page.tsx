import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sessions, scenarios, sessionScores, workspaceMembers } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

export default async function WorkspaceDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/auth/login");

  const { id } = await params;

  // Verify membership
  const [member] = await db
    .select()
    .from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, id), eq(workspaceMembers.userId, userId)))
    .limit(1);

  if (!member) redirect("/onboarding");

  const recentSessions = await db
    .select({
      id: sessions.id,
      userId: sessions.userId,
      status: sessions.status,
      createdAt: sessions.createdAt,
      completedAt: sessions.completedAt,
      scenarioName: scenarios.name,
      finalScore: sessionScores.finalScore,
    })
    .from(sessions)
    .innerJoin(scenarios, eq(sessions.scenarioId, scenarios.id))
    .leftJoin(sessionScores, eq(sessions.id, sessionScores.sessionId))
    .where(eq(sessions.workspaceId, id))
    .orderBy(desc(sessions.createdAt))
    .limit(10);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>

      {recentSessions.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">No sessions yet.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create a scenario first, then start a practice session.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border">
          <div className="grid grid-cols-5 gap-4 border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Scenario</span>
            <span>Rep</span>
            <span>Date</span>
            <span>Status</span>
            <span>Score</span>
          </div>
          {recentSessions.map((s) => (
            <a
              key={s.id}
              href={`/workspace/${id}/sessions/${s.id}`}
              className="grid grid-cols-5 gap-4 px-4 py-3 text-sm hover:bg-accent/50 transition-colors"
            >
              <span className="font-medium">{s.scenarioName}</span>
              <span className="text-muted-foreground">{s.userId.slice(0, 8)}...</span>
              <span className="text-muted-foreground">
                {new Date(s.createdAt).toLocaleDateString()}
              </span>
              <span>
                {s.status === "active" ? (
                  <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400">
                    In Progress
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                    Completed
                  </span>
                )}
              </span>
              <span>{s.finalScore != null ? s.finalScore : "—"}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
