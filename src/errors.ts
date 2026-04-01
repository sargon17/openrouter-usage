export class MissingKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MissingKeyError";
  }
}

export class HttpResponseError extends Error {
  public readonly status: number;
  public readonly serverMessage?: string;

  constructor(status: number, serverMessage?: string) {
    super(`OpenRouter request failed with status ${status}`);
    this.name = "HttpResponseError";
    this.status = status;
    this.serverMessage = serverMessage;
  }
}

export class NetworkRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkRequestError";
  }
}

export class ResponseParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResponseParseError";
  }
}

export function toUserMessage(error: unknown): string {
  if (error instanceof MissingKeyError) {
    return error.message;
  }

  if (error instanceof HttpResponseError) {
    if (error.serverMessage) {
      return `OpenRouter API error (${error.status}): ${error.serverMessage}`;
    }

    return `OpenRouter API error (${error.status}).`;
  }

  if (error instanceof NetworkRequestError || error instanceof ResponseParseError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error.";
}
