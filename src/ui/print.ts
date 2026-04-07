import type { KeyDetails, UsageSnapshot } from "../openrouter/usage";

export function printUsageSnapshot(maskedKey: string, snapshot: UsageSnapshot): void {
  const lines: string[] = [];
  lines.push("OpenRouter usage");
  lines.push(`Key: present (${maskedKey})`);

  if (snapshot.credits.remaining !== undefined) {
    lines.push(`Balance: ${formatCredits(snapshot.credits.remaining)} (${formatCreditUnits(snapshot.credits.remaining)} credits)`);
  } else {
    lines.push("Balance: unavailable");
  }

  if (snapshot.credits.total !== undefined && snapshot.credits.used !== undefined) {
    lines.push(
      `Account usage: ${formatCreditUnits(snapshot.credits.used)}/${formatCreditUnits(snapshot.credits.total)} credits used`,
    );
  } else if (snapshot.credits.total !== undefined) {
    lines.push(`Account credits total: ${formatCreditUnits(snapshot.credits.total)} credits`);
  } else if (snapshot.credits.used !== undefined) {
    lines.push(`Account credits used: ${formatCreditUnits(snapshot.credits.used)} credits`);
  }

  if (snapshot.keyInfo?.label) {
    lines.push(`Key label: ${snapshot.keyInfo.label}`);
  } else if (snapshot.keyInfo?.name) {
    lines.push(`Key name: ${snapshot.keyInfo.name}`);
  }

  const limit = snapshot.keyInfo?.limit;
  const limitRemaining = calculateLimitRemaining(snapshot.keyInfo);

  if (typeof limit === "number") {
    if (typeof limitRemaining === "number") {
      const percentageLeft = limit > 0 ? (limitRemaining / limit) * 100 : 0;
      lines.push(
        `API key limit: ${formatCredits(limitRemaining)}/${formatCredits(limit)} left (${formatPercent(percentageLeft)}% left)`,
      );
    } else {
      lines.push(`API key limit: ${formatCredits(limit)}`);
    }
  }

  console.log(lines.join("\n"));
}

export function printError(message: string): void {
  console.error(`Error: ${message}`);
}

function formatCredits(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCreditUnits(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  }).format(value);
}

function formatPercent(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function calculateLimitRemaining(keyInfo: KeyDetails | undefined): number | undefined {
  if (!keyInfo) {
    return undefined;
  }

  if (typeof keyInfo.limit !== "number") {
    return undefined;
  }

  const usage = usageForDashboard(keyInfo);
  if (typeof usage !== "number") {
    if (typeof keyInfo.limitRemaining === "number") {
      return keyInfo.limitRemaining;
    }

    return undefined;
  }

  return keyInfo.limit - usage;
}

function usageForDashboard(keyInfo: KeyDetails): number | undefined {
  const usage = keyInfo.usage;
  if (typeof usage !== "number") {
    return undefined;
  }

  if (!keyInfo.includeByokInLimit) {
    return usage;
  }

  const byokUsage = keyInfo.byokUsage ?? 0;
  return usage + byokUsage;
}
