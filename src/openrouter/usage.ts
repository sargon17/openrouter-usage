import { HttpResponseError, ResponseParseError } from "../errors";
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
  limit?: number | null;
  usage?: number;
  usageDaily?: number;
  usageWeekly?: number;
  usageMonthly?: number;
  byokUsage?: number;
  byokUsageDaily?: number;
  byokUsageWeekly?: number;
  byokUsageMonthly?: number;
  includeByokInLimit?: boolean;
  limitReset?: string | null;
  limitRemaining?: number | null;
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

  const credits = {
    remaining: computedRemaining,
    total,
    used,
  };

  if (
    credits.remaining === undefined &&
    credits.total === undefined &&
    credits.used === undefined
  ) {
    throw new ResponseParseError("OpenRouter returned an invalid credits payload.");
  }

  return credits;
}

function parseKeyInfo(payload: unknown): KeyDetails {
  const data = extractData(payload);

  const keyInfo = {
    label: readString(data.label),
    name: readString(data.name),
    limit: readNullableNumber(data.limit),
    usage: readNumber(data.usage),
    usageDaily: readNumber(data.usage_daily),
    usageWeekly: readNumber(data.usage_weekly),
    usageMonthly: readNumber(data.usage_monthly),
    byokUsage: readNumber(data.byok_usage),
    byokUsageDaily: readNumber(data.byok_usage_daily),
    byokUsageWeekly: readNumber(data.byok_usage_weekly),
    byokUsageMonthly: readNumber(data.byok_usage_monthly),
    includeByokInLimit: readBoolean(data.include_byok_in_limit),
    limitReset: normalizeLimitReset(readNullableString(data.limit_reset)),
    limitRemaining: readNullableNumber(data.limit_remaining),
  };

  if (
    keyInfo.label === undefined &&
    keyInfo.name === undefined &&
    keyInfo.limit === undefined &&
    keyInfo.usage === undefined &&
    keyInfo.usageDaily === undefined &&
    keyInfo.usageWeekly === undefined &&
    keyInfo.usageMonthly === undefined &&
    keyInfo.byokUsage === undefined &&
    keyInfo.byokUsageDaily === undefined &&
    keyInfo.byokUsageWeekly === undefined &&
    keyInfo.byokUsageMonthly === undefined &&
    keyInfo.includeByokInLimit === undefined &&
    keyInfo.limitReset === undefined &&
    keyInfo.limitRemaining === undefined
  ) {
    throw new ResponseParseError("OpenRouter returned an invalid key payload.");
  }

  return keyInfo;
}

function extractData(payload: unknown): Record<string, unknown> {
  if (!isRecord(payload)) {
    throw new ResponseParseError("OpenRouter returned an invalid response payload.");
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

function readNullableNumber(value: unknown): number | null | undefined {
  if (value === null) {
    return null;
  }

  return readNumber(value);
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    if (value === 1) {
      return true;
    }

    if (value === 0) {
      return false;
    }
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") {
      return true;
    }

    if (normalized === "false" || normalized === "0") {
      return false;
    }
  }

  return undefined;
}

function readNullableString(value: unknown): string | null | undefined {
  if (value === null) {
    return null;
  }

  return readString(value);
}

function normalizeLimitReset(value: string | null | undefined): string | null | undefined {
  if (value === null || value === undefined) {
    return value;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === "day") {
    return "daily";
  }

  if (normalized === "week") {
    return "weekly";
  }

  if (normalized === "month") {
    return "monthly";
  }

  return normalized;
}
