import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { workspaceMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { ScenarioForm } from "../scenario-form";

export default async function NewScenarioPage({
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
    .where(
      and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, userId)
      )
    )
    .limit(1);

  if (!member || (member.role !== "owner" && member.role !== "manager")) {
    redirect(`/workspace/${id}/scenarios`);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Create Scenario</h1>
      <ScenarioForm workspaceId={id} />
    </div>
  );
}
