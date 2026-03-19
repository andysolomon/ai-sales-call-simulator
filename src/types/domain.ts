export type Role = "owner" | "manager" | "rep";

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
}

export interface Scenario {
  id: string;
  workspaceId: string;
  name: string;
  difficulty: "easy" | "medium" | "hard";
  objectionPack: string[];
}

export interface SessionScore {
  objectionScore: number;
  outcomeScore: number;
  finalScore: number;
  coachNotes: string;
  confidence: number;
}
