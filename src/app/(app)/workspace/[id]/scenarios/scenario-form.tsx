"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface ScenarioFormProps {
  workspaceId: string;
  initial?: {
    id: string;
    name: string;
    difficulty: string;
    buyerName: string;
    buyerCompany: string;
    buyerRole: string;
    painPoints: string[];
    personalityTraits: string[];
    objectionPack: string[];
  };
}

export function ScenarioForm({ workspaceId, initial }: ScenarioFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(initial?.name ?? "");
  const [difficulty, setDifficulty] = useState(initial?.difficulty ?? "medium");
  const [buyerName, setBuyerName] = useState(initial?.buyerName ?? "");
  const [buyerCompany, setBuyerCompany] = useState(initial?.buyerCompany ?? "");
  const [buyerRole, setBuyerRole] = useState(initial?.buyerRole ?? "");
  const [painPoints, setPainPoints] = useState(
    initial?.painPoints?.join("\n") ?? ""
  );
  const [personalityTraits, setPersonalityTraits] = useState(
    initial?.personalityTraits?.join("\n") ?? ""
  );
  const [objectionPack, setObjectionPack] = useState(
    initial?.objectionPack?.join("\n") ?? ""
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name,
      difficulty,
      buyerName,
      buyerCompany,
      buyerRole,
      painPoints: painPoints
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      personalityTraits: personalityTraits
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      objectionPack: objectionPack
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const isEdit = !!initial?.id;
    const url = isEdit
      ? `/api/workspaces/${workspaceId}/scenarios/${initial.id}`
      : `/api/workspaces/${workspaceId}/scenarios`;

    try {
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(
          typeof data.error === "string"
            ? data.error
            : "Validation failed. Check all fields."
        );
        return;
      }

      router.push(`/workspace/${workspaceId}/scenarios`);
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const textareaClass =
    "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Scenario Details */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Scenario Details
        </legend>
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Scenario Name
          </label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enterprise SaaS Demo"
            className={inputClass}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="difficulty" className="text-sm font-medium">
            Difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className={inputClass}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </fieldset>

      {/* Buyer Persona */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Buyer Persona
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="buyerName" className="text-sm font-medium">
              Buyer Name
            </label>
            <input
              id="buyerName"
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Sarah Chen"
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="buyerCompany" className="text-sm font-medium">
              Company
            </label>
            <input
              id="buyerCompany"
              type="text"
              required
              value={buyerCompany}
              onChange={(e) => setBuyerCompany(e.target.value)}
              placeholder="Acme Corp"
              className={inputClass}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="buyerRole" className="text-sm font-medium">
            Role
          </label>
          <input
            id="buyerRole"
            type="text"
            required
            value={buyerRole}
            onChange={(e) => setBuyerRole(e.target.value)}
            placeholder="VP of Engineering"
            className={inputClass}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="painPoints" className="text-sm font-medium">
            Pain Points (one per line)
          </label>
          <textarea
            id="painPoints"
            required
            value={painPoints}
            onChange={(e) => setPainPoints(e.target.value)}
            placeholder="Scaling issues with current vendor&#10;Budget constraints this quarter"
            className={textareaClass}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="personalityTraits" className="text-sm font-medium">
            Personality Traits (one per line)
          </label>
          <textarea
            id="personalityTraits"
            required
            value={personalityTraits}
            onChange={(e) => setPersonalityTraits(e.target.value)}
            placeholder="Analytical&#10;Detail-oriented&#10;Risk-averse"
            className={textareaClass}
          />
        </div>
      </fieldset>

      {/* Objections */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Objection Pack
        </legend>
        <div className="space-y-2">
          <label htmlFor="objectionPack" className="text-sm font-medium">
            Objections (one per line)
          </label>
          <textarea
            id="objectionPack"
            required
            value={objectionPack}
            onChange={(e) => setObjectionPack(e.target.value)}
            placeholder="We already have a solution in place&#10;The price is too high&#10;I need to check with my team"
            className={textareaClass}
          />
        </div>
      </fieldset>

      <Button type="submit" disabled={loading} className="w-full">
        {loading
          ? initial
            ? "Saving..."
            : "Creating..."
          : initial
            ? "Save Changes"
            : "Create Scenario"}
      </Button>
    </form>
  );
}
