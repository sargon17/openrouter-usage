import { MissingKeyError } from "../errors";

export interface KeyInput {
  cliKey?: string;
  envKey?: string;
}

export function cleanKey(raw?: string): string | undefined {
  if (raw === undefined) {
    return undefined;
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return "";
  }

  const first = trimmed[0];
  const last = trimmed[trimmed.length - 1];
  const isMatchingQuotes =
    trimmed.length >= 2 &&
    ((first === '"' && last === '"') || (first === "'" && last === "'"));

  return isMatchingQuotes ? trimmed.slice(1, -1).trim() : trimmed;
}

export function resolveApiKey(input: KeyInput): string {
  const cleanedCliKey = cleanKey(input.cliKey);
  const cleanedEnvKey = cleanKey(input.envKey);
  const resolved = cleanedCliKey ?? cleanedEnvKey;

  if (!resolved) {
    throw new MissingKeyError(
      "Missing OpenRouter API key. Pass --key <key> or set OPENROUTER_API_KEY.",
    );
  }

  return resolved;
}

export function maskKey(key: string): string {
  if (key.length <= 4) {
    return "****";
  }

  return `sk-...${key.slice(-4)}`;
}
