import { HttpResponseError, NetworkRequestError, ResponseParseError } from "../errors";

export interface OpenRouterClientOptions {
  apiKey: string;
  baseUrl: string;
  referrer?: string;
  title?: string;
}

export class OpenRouterClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly referrer?: string;
  private readonly title?: string;

  constructor(options: OpenRouterClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = trimTrailingSlash(options.baseUrl);
    this.referrer = options.referrer;
    this.title = options.title;
  }

  async getJson(path: string): Promise<unknown> {
    const url = `${this.baseUrl}${path}`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        headers: this.buildHeaders(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed.";
      throw new NetworkRequestError(`Network error while requesting ${path}: ${message}`);
    }

    if (!response.ok) {
      const payload = await tryReadJson(response);
      throw new HttpResponseError(response.status, extractServerMessage(payload));
    }

    return readJson(response);
  }

  private buildHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };

    if (this.referrer) {
      headers["HTTP-Referer"] = this.referrer;
    }

    if (this.title) {
      headers["X-Title"] = this.title;
    }

    return headers;
  }
}

function trimTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ResponseParseError("OpenRouter returned invalid JSON.");
  }
}

async function tryReadJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function extractServerMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) {
    return undefined;
  }

  const topLevelMessage = readString(payload.message);
  if (topLevelMessage) {
    return topLevelMessage;
  }

  const error = payload.error;
  if (isRecord(error)) {
    const nestedMessage = readString(error.message);
    if (nestedMessage) {
      return nestedMessage;
    }
  }

  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}
