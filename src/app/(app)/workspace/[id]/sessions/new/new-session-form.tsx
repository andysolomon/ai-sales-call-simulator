"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface Scenario {
  id: string;
  name: string;
  difficulty: string;
  buyerName: string;
  buyerRole: string;
}

export function NewSessionForm({
  workspaceId,
  scenarios,
}: {
  workspaceId: string;
  scenarios: Scenario[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    if (!selectedId) return;
    setLoading(true);

    const res = await fetch(`/api/workspaces/${workspaceId}/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenarioId: selectedId }),
    });

    if (res.ok) {
      const { session } = await res.json();
      router.push(`/workspace/${workspaceId}/sessions/${session.id}`);
    }

    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Select a scenario to practice with.</p>
      <div className="grid gap-3">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`rounded-lg border p-4 text-left transition-colors ${
              selectedId === s.id
                ? "border-primary bg-accent"
                : "border-border hover:bg-accent/50"
            }`}
          >
            <div className="font-medium">{s.name}</div>
            <div className="text-sm text-muted-foreground mt-1">
              {s.buyerName} - {s.buyerRole} ({s.difficulty})
            </div>
          </button>
        ))}
      </div>
      <Button onClick={handleStart} disabled={!selectedId || loading} className="w-full">
        {loading ? "Starting..." : "Start Session"}
      </Button>
    </div>
  );
}
