import { HttpResponseError } from "../errors";
import type { OpenRouterClient } from "./client";

export interface UsageSnapshot {
  credits: CreditDetails;
  keyInfo?: KeyDetails;
}

export interface CreditDetails {
  remaining?: number;
  total?: number;
  used?: number;
}

export interface KeyDetails {
  label?: string;
  name?: string;
}

export async function fetchUsageSnapshot(client: OpenRouterClient): Promise<UsageSnapshot> {
  const creditsPayload = await client.getJson("/credits");
  const credits = parseCredits(creditsPayload);

  let keyInfo: KeyDetails | undefined;
  try {
    const keyPayload = await client.getJson("/key");
    keyInfo = parseKeyInfo(keyPayload);
  } catch (error) {
    if (!(error instanceof HttpResponseError) || error.status !== 404) {
      throw error;
    }
  }

  return {
    credits,
    keyInfo,
  };
}

function parseCredits(payload: unknown): CreditDetails {
  const data = extractData(payload);

  const remaining = readNumber(data.remaining_credits) ?? readNumber(data.remaining);
  const total = readNumber(data.total_credits) ?? readNumber(data.total);
  const used = readNumber(data.total_usage) ?? readNumber(data.used);

  const computedRemaining =
    remaining ?? (typeof total === "number" && typeof used === "number" ? total - used : undefined);

  return {
    remaining: computedRemaining,
    total,
    used,
  };
}

function parseKeyInfo(payload: unknown): KeyDetails {
  const data = extractData(payload);

  return {
    label: readString(data.label),
    name: readString(data.name),
  };
}

function extractData(payload: unknown): Record<string, unknown> {
  if (!isRecord(payload)) {
    return {};
  }

  const nested = payload.data;
  return isRecord(nested) ? nested : payload;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}
