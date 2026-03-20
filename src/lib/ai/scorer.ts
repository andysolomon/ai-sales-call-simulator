import { generateText, Output } from "ai";
import { z } from "zod";
import { getScoringModel } from "@/lib/ai/models";

const scoreSchema = z.object({
  objectionScore: z
    .number()
    .min(0)
    .max(100)
    .describe("How well the rep handled objections and resistance (0-100)"),
  outcomeScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "Likelihood the conversation would advance to next steps (0-100)"
    ),
  coachNotes: z
    .string()
    .describe(
      "Specific, actionable coaching feedback with examples from the transcript"
    ),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence in the scoring accuracy (0-1)"),
});

export type ScoreResult = z.infer<typeof scoreSchema> & {
  finalScore: number;
};

interface Turn {
  speaker: string;
  message: string;
}

export async function scoreSession(turns: Turn[]): Promise<ScoreResult> {
  const transcript = turns
    .map((t) => `[${t.speaker.toUpperCase()}]: ${t.message}`)
    .join("\n\n");

  const { model, providerOptions } = getScoringModel();

  const result = await generateText({
    model,
    providerOptions,
    output: Output.object({ schema: scoreSchema }),
    prompt: `You are an expert B2B sales coach scoring a simulated sales call.

## Scoring Rubric

### Objection Score (0-100)
- How well did the rep identify and address buyer objections?
- Did they acknowledge concerns before responding?
- Were responses specific and evidence-based, or generic?
- Did they maintain composure under pressure?
- 0-30: Poor — ignored or fumbled objections
- 31-60: Adequate — addressed some but missed key ones or gave weak responses
- 61-80: Good — addressed most objections competently
- 81-100: Excellent — masterfully handled all objections with specifics

### Outcome Score (0-100)
- How likely is this conversation to advance to a next step?
- Did the rep build rapport and establish credibility?
- Was there a clear ask or next step proposed?
- Did the buyer show increasing engagement over time?
- 0-30: Very unlikely to advance
- 31-60: Possible but uncertain
- 61-80: Likely to advance
- 81-100: Almost certainly advancing with enthusiasm

### Coach Notes
Provide 3-5 specific, actionable coaching points. Reference specific moments in the transcript. Include both what went well and what to improve.

### Confidence
Rate your confidence in this assessment from 0 to 1. Lower confidence for very short conversations or ambiguous interactions.

## Transcript
${transcript}

Score this sales simulation transcript according to the rubric above.`,
  });

  const output = await result.output;
  if (!output) {
    throw new Error("AI scoring produced no output");
  }

  const finalScore = Math.round(
    output.objectionScore * 0.7 + output.outcomeScore * 0.3
  );

  return {
    ...output,
    finalScore,
  };
}
