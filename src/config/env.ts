export interface EnvConfig {
  apiKey?: string;
  apiUrl?: string;
  httpReferer?: string;
  xTitle?: string;
}

export function readEnv(env: NodeJS.ProcessEnv = process.env): EnvConfig {
  return {
    apiKey: env.OPENROUTER_API_KEY,
    apiUrl: env.OPENROUTER_API_URL,
    httpReferer: env.OPENROUTER_HTTP_REFERER,
    xTitle: env.OPENROUTER_X_TITLE,
  };
}
