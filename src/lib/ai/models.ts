import { gateway } from "@ai-sdk/gateway";

// Chat: prioritize streaming speed + conversational quality
const CHAT_MODELS = [
  "anthropic/claude-sonnet-4.6",
  "google/gemini-2.5-flash",
  "openai/gpt-4.1",
  "mistral/mistral-large-3",
  "deepseek/deepseek-v3.2",
  "moonshotai/kimi-k2",
  "minimax/minimax-m2.5",
  "alibaba/qwen3-max",
  "zai/glm-4.7",
] as const;

// Scoring: prioritize structured output accuracy (Output.object + zod)
const SCORING_MODELS = [
  "anthropic/claude-sonnet-4.6",
  "openai/gpt-4.1",
  "google/gemini-2.5-pro",
  "mistral/mistral-large-3",
  "deepseek/deepseek-v3.2",
  "moonshotai/kimi-k2",
  "minimax/minimax-m2.5",
  "alibaba/qwen3-max",
  "zai/glm-4.7",
] as const;

export function getChatModel() {
  return {
    model: gateway("anthropic/claude-sonnet-4.6"),
    providerOptions: { gateway: { models: [...CHAT_MODELS] } },
  };
}

export function getScoringModel() {
  return {
    model: gateway("anthropic/claude-sonnet-4.6"),
    providerOptions: { gateway: { models: [...SCORING_MODELS] } },
  };
}
