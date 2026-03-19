import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { scenarios, workspaceMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export default async function ScenariosPage({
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

  const isManager = member.role === "owner" || member.role === "manager";

  const rows = await db
    .select()
    .from(scenarios)
    .where(eq(scenarios.workspaceId, id))
    .orderBy(scenarios.createdAt);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Scenarios</h1>
        {isManager && (
          <a
            href={`/workspace/${id}/scenarios/new`}
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Create Scenario
          </a>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">No scenarios yet.</p>
          {isManager && (
            <p className="text-sm text-muted-foreground mt-1">
              Create your first scenario to get started.
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-border">
          <div className="grid grid-cols-4 gap-4 border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Name</span>
            <span>Buyer</span>
            <span>Difficulty</span>
            <span>Objections</span>
          </div>
          {rows.map((s) => (
            <div
              key={s.id}
              className="grid grid-cols-4 gap-4 px-4 py-3 text-sm border-b border-border last:border-0"
            >
              <span className="font-medium">{s.name}</span>
              <span className="text-muted-foreground">
                {s.buyerName}, {s.buyerRole}
              </span>
              <span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    s.difficulty === "easy"
                      ? "bg-green-500/10 text-green-400"
                      : s.difficulty === "medium"
                        ? "bg-yellow-500/10 text-yellow-400"
                        : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {s.difficulty}
                </span>
              </span>
              <span className="text-muted-foreground">
                {(s.objectionPack as string[]).length}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
