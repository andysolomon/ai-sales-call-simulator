import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  sessions,
  scenarios,
  sessionTurns,
  sessionScores,
} from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { SessionChat } from "./session-chat";

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/auth/login");

  const { id, sessionId } = await params;

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1);

  if (!session || session.workspaceId !== id) {
    redirect(`/workspace/${id}/dashboard`);
  }

  const [scenario] = await db
    .select()
    .from(scenarios)
    .where(eq(scenarios.id, session.scenarioId))
    .limit(1);

  if (!scenario) {
    redirect(`/workspace/${id}/dashboard`);
  }

  // Active session: show streaming chat
  if (session.status === "active") {
    return (
      <SessionChat
        sessionId={sessionId}
        scenarioName={scenario.name}
        buyerName={scenario.buyerName}
        buyerRole={scenario.buyerRole}
        difficulty={scenario.difficulty}
        isCompleted={false}
      />
    );
  }

  // Completed session: show transcript + scores
  const turns = await db
    .select()
    .from(sessionTurns)
    .where(eq(sessionTurns.sessionId, sessionId))
    .orderBy(sessionTurns.turnIndex);

  const [score] = await db
    .select()
    .from(sessionScores)
    .where(eq(sessionScores.sessionId, sessionId))
    .limit(1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {scenario.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {scenario.buyerName} - {scenario.buyerRole} ({scenario.difficulty})
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-400">
          Completed
        </span>
      </div>

      {/* Score panel */}
      {score && (
        <div className="rounded-lg border border-border p-4 space-y-3">
          <h2 className="font-semibold">Scores</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{score.objectionScore}</div>
              <div className="text-xs text-muted-foreground">Objection</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{score.outcomeScore}</div>
              <div className="text-xs text-muted-foreground">Outcome</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{score.finalScore}</div>
              <div className="text-xs text-muted-foreground">Final</div>
            </div>
          </div>
          {score.coachNotes && score.coachNotes !== "Scoring not yet implemented" && (
            <div className="mt-3 pt-3 border-t border-border">
              <h3 className="text-sm font-medium mb-1">Coach Notes</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {score.coachNotes}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Transcript */}
      <div className="space-y-3">
        <h2 className="font-semibold">
          Transcript ({turns.length} turns)
        </h2>
        {turns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No messages recorded.</p>
        ) : (
          <div className="space-y-3">
            {turns.map((t) => (
              <div
                key={t.id}
                className={`rounded-lg p-3 ${
                  t.speaker === "rep"
                    ? "bg-primary/10 ml-12"
                    : "bg-muted mr-12"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium uppercase">
                    {t.speaker === "rep" ? "Rep" : scenario.buyerName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(t.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{t.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
