import { commands } from "../commands";
import type { Command } from "../types/command";

let byNameCache: Map<string, Command> | null = null;
function getByName(): Map<string, Command> {
  if (!byNameCache) {
    byNameCache = new Map(commands.map(command => [command.name, command]));
  }
  return byNameCache;
}

const ALIASES: Record<string, string> = {
  blog: "blogs",
};

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export const commandRegistry = {
  get: (name: string) => getByName().get(ALIASES[name] ?? name),
  getVisible: () => commands.filter(command => !command.hidden),
  resolveInput(rawInput: string) {
    const raw = rawInput.trim();
    const tokens = raw ? raw.split(/\s+/) : [];
    const isExplicitCommand = raw.startsWith("/");
    const rawName = (tokens[0] || "").toLowerCase().replace(/^\//, "");
    const commandName = ALIASES[rawName] ?? rawName;
    const commandExists = getByName().has(commandName);
    return {
      raw,
      isExplicitCommand,
      commandName,
      args: tokens.slice(1),
      commandExists,
    };
  },
  suggest(rawInput: string): string[] {
    const token = rawInput
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/^\//, "");
    if (!token) return [];
    const visibleNames = commands.filter(c => !c.hidden).map(c => c.name);
    const scored = visibleNames
      .map(name => ({
        name,
        prefix: name.startsWith(token) || token.startsWith(name),
        distance: editDistance(token, name),
      }))
      .filter(item => item.prefix || item.distance <= 2)
      .sort(
        (a, b) =>
          Number(b.prefix) - Number(a.prefix) ||
          a.distance - b.distance ||
          a.name.localeCompare(b.name)
      );
    return scored.slice(0, 2).map(item => item.name);
  },
};
