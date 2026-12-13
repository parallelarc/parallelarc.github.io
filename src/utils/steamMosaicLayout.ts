export const STEAM_HEADER_WIDTH = 460;
export const STEAM_HEADER_HEIGHT = 215;

export interface SteamGame {
  id?: string;
  appId?: number;
  name: string;
  platform?: string;
  source?: "steam" | "steam-family" | "manual";
  playtimeMinutes: number;
  playtimeHours: number;
  playtime2WeeksMinutes?: number;
  lastPlayedAt?: string;
  reviewCount?: number;
  percentPositive?: number;
  personalRating?: number;
  achievements?: {
    unlocked: number;
    total: number;
  };
  weight?: number;
  imageUrl: string;
  storeUrl?: string;
}

export interface SteamSnapshot {
  generatedAt: string;
  profileUrl: string;
  totalGames: number;
  totalHours: number;
  games: SteamGame[];
}

export interface CascadeRow {
  rowIndex: number;
  items: Array<{ key: string; game: SteamGame }>;
}

// Curated cascading density: 2 hero -> 3 feature -> 4 highlight -> 5 -> 6 per row.
// First 5 rows hold exactly 20 games in a balanced, flush pyramid.
export const CASCADE_TIER_SIZES = [2, 3, 4, 5, 6] as const;
export const DEFAULT_VISIBLE_ROWS = 5;
export const COMPACT_DEFAULT_VISIBLE_ROWS = 7;

export function getGameKey(game: SteamGame): string {
  if (game.id) return game.id;
  if (typeof game.appId === "number") return `steam:${game.appId}`;
  return `game:${game.name}`;
}

function getEffectiveWeight(game: SteamGame): number {
  if (typeof game.weight === "number" && game.weight > 0) return game.weight;
  return 0;
}

export function sortGamesByWeight(games: SteamGame[]): SteamGame[] {
  return [...games].sort(
    (a, b) =>
      getEffectiveWeight(b) - getEffectiveWeight(a) ||
      getGameKey(a).localeCompare(getGameKey(b))
  );
}

/**
 * Splits ranked games into full-width justified rows (2 -> 3 -> 4 -> 5 -> 6 -> 6...).
 * Tail items beyond the initial tiers are distributed evenly across 5- or 6-item rows
 * so the bottom row never ends with a sparse orphan or trailing empty hole.
 */
export function buildCascadingRows(games: SteamGame[]): CascadeRow[] {
  if (games.length === 0) return [];
  const sorted = sortGamesByWeight(games).map(game => ({
    key: getGameKey(game),
    game,
  }));

  const rows: CascadeRow[] = [];
  let cursor = 0;

  // Fill leading visual tiers (2, 3, 4, 5) while enough items remain.
  for (const tierSize of CASCADE_TIER_SIZES.slice(0, -1)) {
    if (cursor >= sorted.length) break;
    const remaining = sorted.length - cursor;
    // Avoid leaving a 1-item orphan directly after a tier.
    const take =
      remaining === tierSize + 1 ? remaining : Math.min(tierSize, remaining);
    rows.push({
      rowIndex: rows.length,
      items: sorted.slice(cursor, cursor + take),
    });
    cursor += take;
  }

  // Distribute remaining games into balanced 5- or 6-tile rows.
  const tail = sorted.slice(cursor);
  if (tail.length > 0) {
    const maxPerRow = CASCADE_TIER_SIZES[CASCADE_TIER_SIZES.length - 1];
    const rowCount = Math.ceil(tail.length / maxPerRow);
    const baseSize = Math.floor(tail.length / rowCount);
    const extraRows = tail.length % rowCount;
    let tailCursor = 0;
    for (let i = 0; i < rowCount; i += 1) {
      const size = baseSize + (i < extraRows ? 1 : 0);
      rows.push({
        rowIndex: rows.length,
        items: tail.slice(tailCursor, tailCursor + size),
      });
      tailCursor += size;
    }
  }

  return rows;
}

/**
 * Compact mobile layout (<480px): 2-tile hero row followed by balanced 2- or
 * 3-tile flush rows so no row wraps into orphan tiles or leaves empty gaps.
 * First 7 rows (2 + 6*3) hold exactly 20 games, matching desktop initial count.
 */
export function buildCompactMosaicRows(games: SteamGame[]): CascadeRow[] {
  if (games.length === 0) return [];
  const sorted = sortGamesByWeight(games).map(game => ({
    key: getGameKey(game),
    game,
  }));

  if (sorted.length <= 3) {
    return [{ rowIndex: 0, items: sorted }];
  }

  const rows: CascadeRow[] = [
    {
      rowIndex: 0,
      items: sorted.slice(0, 2),
    },
  ];
  const tail = sorted.slice(2);
  const rowCount = Math.ceil(tail.length / 3);
  const baseSize = Math.floor(tail.length / rowCount);
  const extraRows = tail.length % rowCount;
  let cursor = 0;

  for (let i = 0; i < rowCount; i += 1) {
    const size = baseSize + (i < extraRows ? 1 : 0);
    rows.push({
      rowIndex: rows.length,
      items: tail.slice(cursor, cursor + size),
    });
    cursor += size;
  }

  return rows;
}
