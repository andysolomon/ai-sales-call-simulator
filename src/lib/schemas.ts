import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
});

export const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["manager", "rep"]),
});

export const scenarioSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  buyerName: z.string().min(1, "Buyer name is required"),
  buyerCompany: z.string().min(1, "Buyer company is required"),
  buyerRole: z.string().min(1, "Buyer role is required"),
  painPoints: z.array(z.string()).min(1, "At least one pain point is required"),
  personalityTraits: z
    .array(z.string())
    .min(1, "At least one personality trait is required"),
  objectionPack: z
    .array(z.string())
    .min(1, "At least one objection is required"),
});

export const updateScenarioSchema = scenarioSchema.partial();

export const createSessionSchema = z.object({
  scenarioId: z.string().uuid("Invalid scenario ID"),
});

export const turnSchema = z.object({
  message: z.string().min(1, "Message is required"),
});
