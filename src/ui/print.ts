import type { UsageSnapshot } from "../openrouter/usage";

export function printUsageSnapshot(maskedKey: string, snapshot: UsageSnapshot): void {
  const lines: string[] = [];
  lines.push("OpenRouter usage");
  lines.push(`Key: present (${maskedKey})`);

  if (snapshot.credits.remaining !== undefined) {
    lines.push(`Credits remaining: ${formatNumber(snapshot.credits.remaining)}`);
  } else {
    lines.push("Credits remaining: unavailable");
  }

  if (snapshot.credits.total !== undefined) {
    lines.push(`Credits total: ${formatNumber(snapshot.credits.total)}`);
  }

  if (snapshot.credits.used !== undefined) {
    lines.push(`Credits used: ${formatNumber(snapshot.credits.used)}`);
  }

  if (snapshot.keyInfo?.label) {
    lines.push(`Key label: ${snapshot.keyInfo.label}`);
  } else if (snapshot.keyInfo?.name) {
    lines.push(`Key name: ${snapshot.keyInfo.name}`);
  }

  console.log(lines.join("\n"));
}

export function printError(message: string): void {
  console.error(`Error: ${message}`);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(value);
}
