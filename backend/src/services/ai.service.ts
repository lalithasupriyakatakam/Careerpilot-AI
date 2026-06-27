import { env } from "../config/env";
import { logger } from "../config/logger";

/**
 * Pluggable AI provider layer.
 *
 * All AI-powered features (Resume Analyzer, AI Resume Builder, AI Career Mentor,
 * AI Mock Interviewer) call `generateText()` / `generateJSON()` below instead of
 * calling a provider SDK directly. This means swapping providers, or running
 * fully offline in dev/CI, only requires changing AI_PROVIDER in .env.
 *
 * Supported providers:
 *  - "anthropic": calls the Anthropic Messages API (requires ANTHROPIC_API_KEY)
 *  - "openai":    calls the OpenAI Chat Completions API (requires OPENAI_API_KEY)
 *  - "mock":      deterministic canned responses, used automatically when no
 *                 API key is configured, and in tests
 */

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface GenerateOptions {
  system?: string;
  maxTokens?: number;
  temperature?: number;
}

function resolveProvider(): "anthropic" | "openai" | "mock" {
  if (env.ai.provider === "anthropic" && env.ai.anthropicApiKey) return "anthropic";
  if (env.ai.provider === "openai" && env.ai.openaiApiKey) return "openai";
  return "mock";
}

export async function generateText(messages: ChatMessage[], options: GenerateOptions = {}): Promise<string> {
  const provider = resolveProvider();

  try {
    switch (provider) {
      case "anthropic":
        return await callAnthropic(messages, options);
      case "openai":
        return await callOpenAI(messages, options);
      default:
        return mockResponse(messages);
    }
  } catch (err) {
    logger.error("AI provider call failed, falling back to mock", { provider, err });
    return mockResponse(messages);
  }
}

export async function generateJSON<T>(messages: ChatMessage[], options: GenerateOptions = {}): Promise<T> {
  const jsonInstruction: ChatMessage = {
    role: "system",
    content: "Respond ONLY with valid JSON. No prose, no markdown fences, no preamble.",
  };
  const raw = await generateText([jsonInstruction, ...messages], options);
  const cleaned = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch (err) {
    logger.error("Failed to parse AI JSON response", { raw });
    throw new Error("AI returned malformed JSON");
  }
}

// ── Anthropic ────────────────────────────────────────────────────────────

async function callAnthropic(messages: ChatMessage[], options: GenerateOptions): Promise<string> {
  const system = [options.system, ...messages.filter((m) => m.role === "system").map((m) => m.content)]
    .filter(Boolean)
    .join("\n");

  const turns = messages.filter((m) => m.role !== "system");

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.ai.anthropicApiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: options.maxTokens ?? 1024,
      system: system || undefined,
      messages: turns,
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return (data.content ?? [])
    .map((block: { type: string; text?: string }) => (block.type === "text" ? block.text ?? "" : ""))
    .join("\n")
    .trim();
}

// ── OpenAI ───────────────────────────────────────────────────────────────

async function callOpenAI(messages: ChatMessage[], options: GenerateOptions): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.ai.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: options.maxTokens ?? 1024,
      temperature: options.temperature ?? 0.7,
      messages: options.system ? [{ role: "system", content: options.system }, ...messages] : messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

// ── Mock (offline / no API key configured) ──────────────────────────────

function mockResponse(messages: ChatMessage[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  return `[mock-ai] No AI_PROVIDER API key is configured, so this is a placeholder response.\n\nYou asked: "${lastUser.slice(
    0,
    160
  )}"\n\nSet ANTHROPIC_API_KEY or OPENAI_API_KEY in .env to get real AI-generated output.`;
}
