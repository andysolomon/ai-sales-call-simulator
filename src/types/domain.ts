export type Role = "owner" | "manager" | "rep";

export type Difficulty = "easy" | "medium" | "hard";

export type SessionStatus = "active" | "completed";

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
}

export interface Scenario {
  id: string;
  workspaceId: string;
  name: string;
  difficulty: Difficulty;
  buyerName: string;
  buyerCompany: string;
  buyerRole: string;
  painPoints: string[];
  personalityTraits: string[];
  objectionPack: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  workspaceId: string;
  scenarioId: string;
  userId: string;
  status: SessionStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface SessionTurn {
  id: string;
  sessionId: string;
  speaker: "rep" | "buyer";
  message: string;
  turnIndex: number;
  createdAt: string;
}

export interface SessionScore {
  objectionScore: number;
  outcomeScore: number;
  finalScore: number;
  coachNotes: string;
  confidence: number;
}
