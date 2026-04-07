# openrouter-usage

A small Bun-first TypeScript CLI that fetches and prints a one-time OpenRouter usage snapshot.

## Requirements

- Bun installed (`bun --version`)
- An OpenRouter API key

## Install dependencies

```bash
bun install
```

## Run from source

```bash
bun run src/cli.ts usage
```

Running without a subcommand defaults to `usage`:

```bash
bun run src/cli.ts
```

## Use the CLI key from environment

```bash
export OPENROUTER_API_KEY="sk-..."
bun run src/cli.ts usage
```

## Reuse the key from opencode

If `~/.local/share/opencode/auth.json` exists and contains:

```json
{
  "openrouter": {
    "type": "api",
    "key": "sk-..."
  }
}
```

the CLI will use that key automatically before falling back to `OPENROUTER_API_KEY`.

## Use a key for one invocation

```bash
bun run src/cli.ts usage --key "sk-..."
```

The key input is normalized (trims whitespace and strips wrapping single/double quotes).
If the normalized `--key` value is empty, the CLI ignores it and continues with the usual fallback order.

## Optional request configuration

- `--base-url <url>` or `OPENROUTER_API_URL`
- `--referrer <url>` or `OPENROUTER_HTTP_REFERER`
- `--title <title>` or `OPENROUTER_X_TITLE`

Example:

```bash
export OPENROUTER_API_KEY="sk-..."
export OPENROUTER_HTTP_REFERER="https://example.com"
export OPENROUTER_X_TITLE="My CLI"
bun run src/cli.ts usage --base-url "https://openrouter.ai/api/v1"
```

## Run via package bin name

The package bin is `openrouter-usage` and points to `src/cli.ts` (Bun shebang).

If installed globally in a Bun-compatible environment, run:

```bash
openrouter-usage
```

This is equivalent to:

```bash
openrouter-usage usage
```

## Development scripts

```bash
bun run lint
bun run format
```

## Exit codes

- `0` success
- `1` any error (missing key, API error, network error, invalid response payload)
