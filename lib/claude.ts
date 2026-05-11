import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function claude(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not set.");
  client = new Anthropic({ apiKey });
  return client;
}

export const HALO_MODEL = "claude-opus-4-7";
