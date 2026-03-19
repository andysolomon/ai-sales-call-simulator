import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().min(2),
});

export const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["manager", "rep"]),
});

export const scenarioSchema = z.object({
  name: z.string().min(2),
  difficulty: z.enum(["easy", "medium", "hard"]),
  objectionPack: z.array(z.string()).min(1),
});

export const createSessionSchema = z.object({
  scenarioId: z.string().min(1),
});

export const turnSchema = z.object({
  speaker: z.enum(["rep", "buyer"]),
  message: z.string().min(1),
});
