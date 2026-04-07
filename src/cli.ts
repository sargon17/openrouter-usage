#!/usr/bin/env bun

import { Command } from "commander";
import { readEnv } from "./config/env";
import { maskKey, resolveApiKey } from "./config/key";
import { toUserMessage } from "./errors";
import { OpenRouterClient } from "./openrouter/client";
import { fetchUsageSnapshot } from "./openrouter/usage";
import { printError, printUsageSnapshot } from "./ui/print";

interface UsageCommandOptions {
  key?: string;
  baseUrl?: string;
  referrer?: string;
  title?: string;
}

const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
const HELP_ARGS = new Set(["-h", "--help", "help"]);

function withDefaultUsageCommand(argv: string[]): string[] {
  const userArgs = argv.slice(2);

  if (userArgs.length === 0) {
    return [...argv.slice(0, 2), "usage"];
  }

  const firstArg = userArgs[0];

  if (HELP_ARGS.has(firstArg) || !firstArg.startsWith("-")) {
    return argv;
  }

  return [...argv.slice(0, 2), "usage", ...userArgs];
}

async function run(): Promise<void> {
  const env = readEnv();
  const program = new Command();

  program
    .name("openrouter-usage")
    .description("Fetch and print a one-time OpenRouter usage snapshot")
    .showHelpAfterError();

  program
    .command("usage")
    .description("Fetch and print current OpenRouter usage")
    .option("--key <key>", "Override API key for this invocation")
    .option("--base-url <url>", "Override OpenRouter API base URL")
    .option("--referrer <url>", "Set HTTP-Referer request header")
    .option("--title <title>", "Set X-Title request header")
    .action(async (options: UsageCommandOptions) => {
      const apiKey = await resolveApiKey({
        cliKey: options.key,
        envKey: env.apiKey,
      });

      const baseUrl = options.baseUrl ?? env.apiUrl ?? DEFAULT_BASE_URL;
      const referrer = options.referrer ?? env.httpReferer;
      const title = options.title ?? env.xTitle;

      const client = new OpenRouterClient({
        apiKey,
        baseUrl,
        referrer,
        title,
      });

      const snapshot = await fetchUsageSnapshot(client);
      printUsageSnapshot(maskKey(apiKey), snapshot);
    });

  await program.parseAsync(withDefaultUsageCommand(process.argv));
}

run().catch((error: unknown) => {
  printError(toUserMessage(error));
  process.exitCode = 1;
});
