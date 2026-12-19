/* eslint-env node */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Only publish what the wall or the detail dialog renders. Never spread the
// source game here: Steam data and ranking inputs are private to the build.
function publicGame(game) {
  const item = {};
  for (const key of ["name", "platform", "imageUrl", "storeUrl"]) {
    if (typeof game[key] === "string" && game[key]) item[key] = game[key];
  }
  for (const key of ["percentPositive", "personalRating"]) {
    if (Number.isFinite(game[key])) item[key] = game[key];
  }
  if (Number.isFinite(game.reviewCount) && game.reviewCount > 0) {
    item.reviewCount = game.reviewCount;
  }
  const { unlocked, total } = game.achievements ?? {};
  if (game.isPerfect === true || (total > 0 && unlocked === total)) {
    item.isPerfect = true;
  }
  return item;
}

export function publicSteamSnapshot({ generatedAt, games }) {
  // After selection, match the previous wall's tie-breaker. Already public
  // snapshots have no weights or IDs, so their array order is preserved.
  const ordered = [...games].sort(
    (a, b) =>
      (b.weight ?? 0) - (a.weight ?? 0) ||
      (a.id ?? "").localeCompare(b.id ?? "")
  );
  return {
    generatedAt: generatedAt
      ? new Date(generatedAt).toISOString().slice(0, 10)
      : undefined,
    games: ordered.map(publicGame),
  };
}

// Vite serves and copies public/ verbatim, including older local snapshots.
export async function sanitizeSteamFile(publicDir = "public") {
  const file = path.join(publicDir, "steam", "games.json");
  let existing;
  try {
    existing = await readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  const sanitized = JSON.stringify(publicSteamSnapshot(JSON.parse(existing)));
  if (existing !== sanitized) await writeFile(file, sanitized, "utf8");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  await sanitizeSteamFile();
}
