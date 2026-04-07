import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { MissingKeyError } from "../errors";

export interface KeyInput {
  cliKey?: string;
  envKey?: string;
}

const OPENCODE_AUTH_PATH = join(
  process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share"),
  "opencode",
  "auth.json",
);

export function cleanKey(raw?: string): string | undefined {
  if (raw === undefined) {
    return undefined;
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  const first = trimmed[0];
  const last = trimmed[trimmed.length - 1];
  const isMatchingQuotes =
    trimmed.length >= 2 &&
    ((first === '"' && last === '"') || (first === "'" && last === "'"));

  const cleaned = isMatchingQuotes ? trimmed.slice(1, -1).trim() : trimmed;
  return cleaned.length > 0 ? cleaned : undefined;
}

export async function resolveApiKey(input: KeyInput): Promise<string> {
  const cleanedCliKey = cleanKey(input.cliKey);
  if (cleanedCliKey) {
    return cleanedCliKey;
  }

  const cleanedOpencodeKey = await readOpencodeApiKey();
  if (cleanedOpencodeKey) {
    return cleanedOpencodeKey;
  }

  const cleanedEnvKey = cleanKey(input.envKey);
  if (cleanedEnvKey) {
    return cleanedEnvKey;
  }

  throw new MissingKeyError(
    `Missing OpenRouter API key. Pass --key <key>, configure opencode at ${OPENCODE_AUTH_PATH}, or set OPENROUTER_API_KEY.`,
  );
}

export function maskKey(key: string): string {
  if (key.length <= 4) {
    return "****";
  }

  return `sk-...${key.slice(-4)}`;
}

async function readOpencodeApiKey(): Promise<string | undefined> {
  let raw: string;
  try {
    raw = await readFile(OPENCODE_AUTH_PATH, "utf8");
  } catch (error) {
    if (isMissingFileError(error)) {
      return undefined;
    }

    throw error;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return undefined;
  }

  if (!isRecord(payload) || !isRecord(payload.openrouter)) {
    return undefined;
  }

  return cleanKey(readString(payload.openrouter.key));
}

function isMissingFileError(error: unknown): boolean {
  return isRecord(error) && error.code === "ENOENT";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}
