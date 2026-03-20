import { streamText, convertToModelMessages } from "ai";
import { requireAuth, AuthError } from "@/lib/auth";
import { getChatModel } from "@/lib/ai/models";
import { db } from "@/lib/db";
import { sessions, scenarios, sessionTurns } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { buildBuyerSystemPrompt } from "@/lib/ai/prompt-builder";
import type { UIMessage } from "ai";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    // Verify session is active
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id))
      .limit(1);

    if (!session) {
      return new Response(JSON.stringify({ error: "Session not found" }), {
        status: 404,
      });
    }

    if (session.status === "completed") {
      return new Response(
        JSON.stringify({ error: "Session is already completed" }),
        { status: 409 }
      );
    }

    // Get scenario for system prompt
    const [scenario] = await db
      .select()
      .from(scenarios)
      .where(eq(scenarios.id, session.scenarioId))
      .limit(1);

    if (!scenario) {
      return new Response(
        JSON.stringify({ error: "Scenario not found" }),
        { status: 404 }
      );
    }

    const { messages } = (await req.json()) as { messages: UIMessage[] };

    const systemPrompt = buildBuyerSystemPrompt({
      buyerName: scenario.buyerName,
      buyerCompany: scenario.buyerCompany,
      buyerRole: scenario.buyerRole,
      painPoints: scenario.painPoints as string[],
      personalityTraits: scenario.personalityTraits as string[],
      objectionPack: scenario.objectionPack as string[],
      difficulty: scenario.difficulty as "easy" | "medium" | "hard",
    });

    // Persist the latest rep message
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "user") {
      const lastMessageText = lastMessage.parts
        ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("") ?? "";

      if (lastMessageText) {
        const [{ value: turnCount }] = await db
          .select({ value: count() })
          .from(sessionTurns)
          .where(eq(sessionTurns.sessionId, id));

        await db.insert(sessionTurns).values({
          sessionId: id,
          speaker: "rep",
          message: lastMessageText,
          turnIndex: turnCount,
        });
      }
    }

    const { model, providerOptions } = getChatModel();

    const result = streamText({
      model,
      providerOptions,
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      onFinish: async ({ text }) => {
        // Persist buyer response
        const [{ value: turnCount }] = await db
          .select({ value: count() })
          .from(sessionTurns)
          .where(eq(sessionTurns.sessionId, id));

        await db.insert(sessionTurns).values({
          sessionId: id,
          speaker: "buyer",
          message: text,
          turnIndex: turnCount,
        });
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (e) {
    if (e instanceof AuthError) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: e.status,
      });
    }
    throw e;
  }
}
