import {
  pgTable,
  text,
  uuid,
  timestamp,
  jsonb,
  integer,
  real,
  pgEnum,
} from "drizzle-orm/pg-core";

export const difficultyEnum = pgEnum("difficulty", [
  "easy",
  "medium",
  "hard",
]);

export const memberRoleEnum = pgEnum("member_role", [
  "owner",
  "manager",
  "rep",
]);

export const sessionStatusEnum = pgEnum("session_status", [
  "active",
  "completed",
]);

// ── Workspaces ──────────────────────────────────────────

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ── Workspace Members ───────────────────────────────────

export const workspaceMembers = pgTable("workspace_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .references(() => workspaces.id, { onDelete: "cascade" })
    .notNull(),
  userId: text("user_id").notNull(), // Clerk user ID
  role: memberRoleEnum("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ── Scenarios ───────────────────────────────────────────

export const scenarios = pgTable("scenarios", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .references(() => workspaces.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerCompany: text("buyer_company").notNull(),
  buyerRole: text("buyer_role").notNull(),
  painPoints: jsonb("pain_points").$type<string[]>().notNull(),
  personalityTraits: jsonb("personality_traits").$type<string[]>().notNull(),
  objectionPack: jsonb("objection_pack").$type<string[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ── Sessions ────────────────────────────────────────────

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .references(() => workspaces.id, { onDelete: "cascade" })
    .notNull(),
  scenarioId: uuid("scenario_id")
    .references(() => scenarios.id, { onDelete: "cascade" })
    .notNull(),
  userId: text("user_id").notNull(), // Clerk user ID of the rep
  status: sessionStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

// ── Session Turns ───────────────────────────────────────

export const sessionTurns = pgTable("session_turns", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id")
    .references(() => sessions.id, { onDelete: "cascade" })
    .notNull(),
  speaker: text("speaker", { enum: ["rep", "buyer"] }).notNull(),
  message: text("message").notNull(),
  turnIndex: integer("turn_index").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ── Session Scores ──────────────────────────────────────

export const sessionScores = pgTable("session_scores", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id")
    .references(() => sessions.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  objectionScore: integer("objection_score").notNull(),
  outcomeScore: integer("outcome_score").notNull(),
  finalScore: integer("final_score").notNull(),
  coachNotes: text("coach_notes").notNull(),
  confidence: real("confidence").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
