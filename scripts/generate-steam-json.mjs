#!/usr/bin/env node
/* eslint-env node */
/* eslint camelcase: "off" */

import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const DEFAULT_VANITY_URL = "parallelarc";
const DEFAULT_MIN_MINUTES = 120;
const DEFAULT_MAX_GAMES = 72;
const DEFAULT_EXTRA_GAMES_PATH = "src/content/siteData/extraGames.json";
const MS_PER_DAY = 86_400_000;
const RECENCY_HALF_LIFE_DAYS = 150;
const RECENCY_MAX_BOOST = 0.45;
const RECENT_ACTIVE_PULSE = 0.18;
const DEFAULT_PERSONAL_RATING = 7;
const STORE_BATCH_SIZE = 100;
const ACHIEVEMENTS_CONCURRENCY = 8;

// Exclude common non-game tools/mod launchers by default (Wallpaper Engine, tModLoader).
export const DEFAULT_EXCLUDE_APP_IDS = [431960, 1281930];

const STEAM_ASSET_BASE =
  "https://shared.fastly.steamstatic.com/store_item_assets/";

export function defaultHeaderUrl(appId) {
  return `${STEAM_ASSET_BASE}steam/apps/${appId}/header.jpg`;
}

export function parseAppIdList(value, fallback = DEFAULT_EXCLUDE_APP_IDS) {
  if (value === undefined) return [...fallback];
  if (String(value).trim() === "") return [];
  return String(value)
    .split(",")
    .map(item => Number.parseInt(item.trim(), 10))
    .filter(id => Number.isInteger(id) && id > 0);
}

export async function loadExtraGamesConfig(
  configPath = DEFAULT_EXTRA_GAMES_PATH
) {
  try {
    const raw = await readFile(configPath, "utf8");
    const parsed = JSON.parse(raw);
    const ratings = {};
    if (parsed?.ratings && typeof parsed.ratings === "object") {
      for (const [key, value] of Object.entries(parsed.ratings)) {
        const numeric = Number(value);
        if (Number.isFinite(numeric)) {
          ratings[String(key)] = numeric;
        }
      }
    }
    return {
      excludeAppIds: Array.isArray(parsed?.excludeAppIds)
        ? parsed.excludeAppIds.filter(id => Number.isInteger(id) && id > 0)
        : [],
      ratings,
      games: Array.isArray(parsed?.games) ? parsed.games : [],
    };
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return { excludeAppIds: [], ratings: {}, games: [] };
    }
    throw error;
  }
}

export function computeGameWeight({
  playtime2WeeksMinutes = 0,
  lastPlayedAt,
  reviewCount = 0,
  percentPositive,
  personalRating,
  nowMs = Date.now(),
}) {
  // Community score combines review positivity quality (non-linear) and player volume (log scale).
  // Playtime hours are intentionally excluded so short masterpieces rank fairly alongside endless games.
  let communityScore = 100;
  const safeReviews = Math.max(0, Number(reviewCount) || 0);
  const hasPositivity =
    typeof percentPositive === "number" && Number.isFinite(percentPositive);
  if (safeReviews > 0 && hasPositivity) {
    const clampedPct = Math.min(100, Math.max(0, percentPositive));
    const positiveCount = Math.round((safeReviews * clampedPct) / 100);
    const qualityFactor = Math.pow(clampedPct / 100, 2.2);
    const popularityFactor = 0.65 + 0.14 * Math.log10(1 + positiveCount);
    communityScore = 100 * qualityFactor * popularityFactor;
  }

  // Recency multiplier rewards recently played titles without favoring long-duration genres.
  const lastPlayedMs = lastPlayedAt ? Date.parse(lastPlayedAt) : Number.NaN;
  const daysSince = Number.isNaN(lastPlayedMs)
    ? Number.POSITIVE_INFINITY
    : Math.max(0, (nowMs - lastPlayedMs) / MS_PER_DAY);
  const isRecentlyActive =
    (Number(playtime2WeeksMinutes) || 0) > 0 || daysSince <= 14;
  const recencyMultiplier =
    1 +
    (Number.isFinite(daysSince)
      ? RECENCY_MAX_BOOST * Math.exp(-daysSince / RECENCY_HALF_LIFE_DAYS)
      : 0) +
    (isRecentlyActive ? RECENT_ACTIVE_PULSE : 0);

  // Personal subjective rating (1-10 scale, neutral default = 7 -> 1.0x).
  let personalMultiplier = 1;
  if (typeof personalRating === "number" && Number.isFinite(personalRating)) {
    const clampedRating = Math.min(10, Math.max(1, personalRating));
    personalMultiplier = Math.pow(clampedRating / DEFAULT_PERSONAL_RATING, 2.0);
  }

  const weight = communityScore * recencyMultiplier * personalMultiplier;
  return Math.round(weight * 10) / 10;
}

export async function resolveSteamId({
  apiKey,
  steamId,
  vanityUrl = DEFAULT_VANITY_URL,
  fetchImpl = fetch,
}) {
  if (steamId && /^\d{17}$/.test(String(steamId).trim())) {
    return String(steamId).trim();
  }
  const url = new URL(
    "https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/"
  );
  url.searchParams.set("key", apiKey);
  url.searchParams.set("vanityurl", vanityUrl);

  const response = await fetchImpl(url.href, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(
      `Steam ResolveVanityURL error: ${response.status} ${response.statusText}`
    );
  }
  const payload = await response.json();
  if (payload?.response?.success !== 1 || !payload.response.steamid) {
    throw new Error(
      `Unable to resolve Steam vanity URL "${vanityUrl}" (success=${payload?.response?.success})`
    );
  }
  return String(payload.response.steamid);
}

export async function fetchStoreItemInfo(appIds, { fetchImpl = fetch } = {}) {
  const infoMap = new Map();
  if (!Array.isArray(appIds) || appIds.length === 0) return infoMap;

  const uniqueIds = [...new Set(appIds.filter(id => Number.isInteger(id)))];
  if (uniqueIds.length === 0) return infoMap;

  for (let start = 0; start < uniqueIds.length; start += STORE_BATCH_SIZE) {
    const batch = uniqueIds.slice(start, start + STORE_BATCH_SIZE);
    const url = new URL(
      "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/"
    );
    url.searchParams.set(
      "input_json",
      JSON.stringify({
        ids: batch.map(appid => ({ appid })),
        context: { language: "english", country_code: "US" },
        data_request: { include_assets: true, include_reviews: true },
      })
    );

    try {
      const response = await fetchImpl(url.href, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const items = payload?.response?.store_items;
      if (!Array.isArray(items)) continue;

      for (const item of items) {
        if (!item?.appid) continue;
        const format = item?.assets?.asset_url_format;
        const header = item?.assets?.header;
        const headerUrl =
          format && header
            ? `${STEAM_ASSET_BASE}${format
                .replace("${FILENAME}", header)
                .replace(/^\/+/, "")}`
            : undefined;
        const summary = item?.reviews?.summary_filtered;
        const reviewCount =
          typeof summary?.review_count === "number"
            ? summary.review_count
            : undefined;
        const percentPositive =
          typeof summary?.percent_positive === "number"
            ? summary.percent_positive
            : undefined;
        infoMap.set(item.appid, {
          name: item.name || undefined,
          headerUrl,
          reviewCount,
          percentPositive,
        });
      }
    } catch {
      // Fall back to default unhashed header URLs if store asset lookup fails.
    }
  }
  return infoMap;
}

export async function fetchPlayerAchievements(
  appIds,
  {
    apiKey,
    steamId,
    fetchImpl = fetch,
    concurrency = ACHIEVEMENTS_CONCURRENCY,
  } = {}
) {
  const achievementMap = new Map();
  if (!apiKey || !steamId || !Array.isArray(appIds) || appIds.length === 0) {
    return achievementMap;
  }

  const queue = [...new Set(appIds.filter(id => Number.isInteger(id)))];
  const workerCount = Math.max(1, Math.min(concurrency, queue.length));

  const workers = Array.from({ length: workerCount }, async () => {
    while (queue.length > 0) {
      const appId = queue.shift();
      if (!Number.isInteger(appId)) continue;
      const url = new URL(
        "https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/"
      );
      url.searchParams.set("key", apiKey);
      url.searchParams.set("steamid", steamId);
      url.searchParams.set("appid", String(appId));

      try {
        const response = await fetchImpl(url.href, {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) continue;
        const payload = await response.json();
        const list = payload?.playerstats?.achievements;
        if (Array.isArray(list) && list.length > 0) {
          const unlocked = list.filter(item => item?.achieved === 1).length;
          achievementMap.set(appId, { unlocked, total: list.length });
        }
      } catch {
        // Ignore games without achievements or individual lookup failures.
      }
    }
  });

  await Promise.all(workers);
  return achievementMap;
}

function normalizeAchievements(value) {
  if (!value || typeof value !== "object") return undefined;
  const unlocked = Number(value.unlocked);
  const total = Number(value.total);
  if (
    !Number.isFinite(unlocked) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    unlocked < 0
  ) {
    return undefined;
  }
  return {
    unlocked: Math.min(Math.round(unlocked), Math.round(total)),
    total: Math.round(total),
  };
}

function parseLastPlayedIso(value) {
  if (typeof value === "number" && value > 0) {
    return new Date(value * 1000).toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return undefined;
}

function lookupPersonalRating(ratings, key, appId, inlineRating) {
  if (typeof inlineRating === "number" && Number.isFinite(inlineRating)) {
    return inlineRating;
  }
  if (!ratings || typeof ratings !== "object") return undefined;
  const candidates = [key];
  if (Number.isInteger(appId)) candidates.push(String(appId));
  if (key.startsWith("manual:")) candidates.push(key.slice("manual:".length));
  for (const candidate of candidates) {
    const value = ratings[candidate];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }
  return undefined;
}

export function buildSteamSnapshot(
  rawOwnedGames,
  {
    recentGames = [],
    extraGames = [],
    ratings = {},
    profileUrl = `https://steamcommunity.com/id/${DEFAULT_VANITY_URL}`,
    minMinutes = DEFAULT_MIN_MINUTES,
    maxGames = DEFAULT_MAX_GAMES,
    excludeAppIds = DEFAULT_EXCLUDE_APP_IDS,
    storeInfoMap = new Map(),
    achievementMap = new Map(),
    generatedAt = new Date().toISOString(),
  } = {}
) {
  const excluded = new Set(excludeAppIds);
  const nowMs = Date.parse(generatedAt) || Date.now();
  const byKey = new Map();

  // 1. Owned Steam library games
  for (const game of Array.isArray(rawOwnedGames) ? rawOwnedGames : []) {
    if (
      !game ||
      !Number.isInteger(game.appid) ||
      excluded.has(game.appid) ||
      typeof game.playtime_forever !== "number"
    ) {
      continue;
    }
    const storeInfo = storeInfoMap.get(game.appid);
    const playtimeHours = Math.round((game.playtime_forever / 60) * 10) / 10;
    const playtime2WeeksMinutes =
      typeof game.playtime_2weeks === "number" ? game.playtime_2weeks : 0;
    const lastPlayedAt = parseLastPlayedIso(game.rtime_last_played);

    byKey.set(`steam:${game.appid}`, {
      id: `steam:${game.appid}`,
      appId: game.appid,
      name: game.name || storeInfo?.name || `App ${game.appid}`,
      platform: "Steam",
      source: game.family_shared ? "steam-family" : "steam",
      playtimeMinutes: game.playtime_forever,
      playtimeHours,
      playtime2WeeksMinutes,
      lastPlayedAt,
      reviewCount: storeInfo?.reviewCount,
      percentPositive: storeInfo?.percentPositive,
      achievements: normalizeAchievements(achievementMap.get(game.appid)),
      imageUrl: storeInfo?.headerUrl || defaultHeaderUrl(game.appid),
      storeUrl: `https://store.steampowered.com/app/${game.appid}/`,
    });
  }

  // 2. Recently played Steam games (catches recently played Family Shared games)
  for (const game of Array.isArray(recentGames) ? recentGames : []) {
    if (
      !game ||
      !Number.isInteger(game.appid) ||
      excluded.has(game.appid) ||
      typeof game.playtime_forever !== "number"
    ) {
      continue;
    }
    const key = `steam:${game.appid}`;
    const existing = byKey.get(key);
    if (existing) {
      if (
        typeof game.playtime_2weeks === "number" &&
        game.playtime_2weeks > existing.playtime2WeeksMinutes
      ) {
        existing.playtime2WeeksMinutes = game.playtime_2weeks;
      }
      if (!existing.lastPlayedAt) {
        existing.lastPlayedAt = generatedAt;
      }
      continue;
    }
    const storeInfo = storeInfoMap.get(game.appid);
    const playtimeMinutes = Math.max(
      game.playtime_forever,
      typeof game.playtime_2weeks === "number" ? game.playtime_2weeks : 0
    );
    byKey.set(key, {
      id: key,
      appId: game.appid,
      name: game.name || storeInfo?.name || `App ${game.appid}`,
      platform: "Steam",
      source: "steam-family",
      playtimeMinutes,
      playtimeHours: Math.round((playtimeMinutes / 60) * 10) / 10,
      playtime2WeeksMinutes:
        typeof game.playtime_2weeks === "number" ? game.playtime_2weeks : 0,
      lastPlayedAt: generatedAt,
      reviewCount: storeInfo?.reviewCount,
      percentPositive: storeInfo?.percentPositive,
      achievements: normalizeAchievements(achievementMap.get(game.appid)),
      imageUrl: storeInfo?.headerUrl || defaultHeaderUrl(game.appid),
      storeUrl: `https://store.steampowered.com/app/${game.appid}/`,
    });
  }

  // 3. Manual extra games (historical Steam Family Shared + non-Steam games)
  for (const entry of Array.isArray(extraGames) ? extraGames : []) {
    if (!entry || typeof entry !== "object") continue;

    const isSteamExtra = Number.isInteger(entry.appId) && entry.appId > 0;
    if (isSteamExtra && excluded.has(entry.appId)) continue;

    const playtimeHours =
      typeof entry.playtimeHours === "number"
        ? Math.round(entry.playtimeHours * 10) / 10
        : typeof entry.playtimeMinutes === "number"
        ? Math.round((entry.playtimeMinutes / 60) * 10) / 10
        : 0;
    const playtimeMinutes =
      typeof entry.playtimeMinutes === "number"
        ? entry.playtimeMinutes
        : Math.round(playtimeHours * 60);

    if (isSteamExtra) {
      const key = `steam:${entry.appId}`;
      const existing = byKey.get(key);
      const storeInfo = storeInfoMap.get(entry.appId);
      const mergedMinutes = Math.max(
        existing?.playtimeMinutes || 0,
        playtimeMinutes
      );
      const mergedHours = Math.round((mergedMinutes / 60) * 10) / 10;
      byKey.set(key, {
        id: key,
        appId: entry.appId,
        name:
          entry.name ||
          existing?.name ||
          storeInfo?.name ||
          `App ${entry.appId}`,
        platform: entry.platform || existing?.platform || "Steam",
        source: entry.source || existing?.source || "steam-family",
        playtimeMinutes: mergedMinutes,
        playtimeHours: mergedHours,
        playtime2WeeksMinutes:
          typeof entry.playtime2WeeksMinutes === "number"
            ? entry.playtime2WeeksMinutes
            : existing?.playtime2WeeksMinutes || 0,
        lastPlayedAt:
          parseLastPlayedIso(entry.lastPlayed || entry.lastPlayedAt) ||
          existing?.lastPlayedAt,
        reviewCount:
          typeof entry.reviewCount === "number"
            ? entry.reviewCount
            : existing?.reviewCount ?? storeInfo?.reviewCount,
        percentPositive:
          typeof entry.percentPositive === "number"
            ? entry.percentPositive
            : existing?.percentPositive ?? storeInfo?.percentPositive,
        personalRating:
          typeof entry.personalRating === "number"
            ? entry.personalRating
            : existing?.personalRating,
        achievements:
          normalizeAchievements(entry.achievements) ||
          existing?.achievements ||
          normalizeAchievements(achievementMap.get(entry.appId)),
        imageUrl:
          entry.imageUrl ||
          existing?.imageUrl ||
          storeInfo?.headerUrl ||
          defaultHeaderUrl(entry.appId),
        storeUrl:
          entry.storeUrl ||
          existing?.storeUrl ||
          `https://store.steampowered.com/app/${entry.appId}/`,
      });
      continue;
    }

    if (!entry.id || !entry.name || !entry.imageUrl) continue;
    const key = `manual:${entry.id}`;
    byKey.set(key, {
      id: key,
      name: String(entry.name),
      platform: entry.platform ? String(entry.platform) : undefined,
      source: "manual",
      playtimeMinutes,
      playtimeHours,
      playtime2WeeksMinutes:
        typeof entry.playtime2WeeksMinutes === "number"
          ? entry.playtime2WeeksMinutes
          : 0,
      lastPlayedAt: parseLastPlayedIso(entry.lastPlayed || entry.lastPlayedAt),
      reviewCount:
        typeof entry.reviewCount === "number" ? entry.reviewCount : undefined,
      percentPositive:
        typeof entry.percentPositive === "number"
          ? entry.percentPositive
          : undefined,
      personalRating:
        typeof entry.personalRating === "number"
          ? entry.personalRating
          : undefined,
      achievements: normalizeAchievements(entry.achievements),
      imageUrl: String(entry.imageUrl),
      storeUrl: entry.storeUrl ? String(entry.storeUrl) : undefined,
    });
  }

  const allEntries = [...byKey.values()];
  const totalMinutes = allEntries.reduce(
    (sum, game) => sum + Math.max(0, game.playtimeMinutes),
    0
  );

  const games = allEntries
    .filter(
      game => game.source === "manual" || game.playtimeMinutes >= minMinutes
    )
    .map(game => {
      const personalRating = lookupPersonalRating(
        ratings,
        game.id,
        game.appId,
        game.personalRating
      );
      return {
        ...game,
        personalRating,
        weight: computeGameWeight({
          playtime2WeeksMinutes: game.playtime2WeeksMinutes,
          lastPlayedAt: game.lastPlayedAt,
          reviewCount: game.reviewCount,
          percentPositive: game.percentPositive,
          personalRating,
          nowMs,
        }),
      };
    })
    .sort(
      (a, b) =>
        b.weight - a.weight ||
        b.playtimeMinutes - a.playtimeMinutes ||
        a.id.localeCompare(b.id)
    )
    .slice(0, maxGames);

  return {
    generatedAt,
    profileUrl,
    totalGames: allEntries.length,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    games,
  };
}

export async function fetchSteamSnapshot({
  apiKey,
  steamId,
  vanityUrl = DEFAULT_VANITY_URL,
  minMinutes = DEFAULT_MIN_MINUTES,
  maxGames = DEFAULT_MAX_GAMES,
  excludeAppIds = DEFAULT_EXCLUDE_APP_IDS,
  extraGames = [],
  ratings = {},
  fetchImpl = fetch,
}) {
  const resolvedId = await resolveSteamId({
    apiKey,
    steamId,
    vanityUrl,
    fetchImpl,
  });

  const ownedUrl = new URL(
    "https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/"
  );
  ownedUrl.searchParams.set("key", apiKey);
  ownedUrl.searchParams.set(
    "input_json",
    JSON.stringify({
      steamid: resolvedId,
      include_appinfo: true,
      include_played_free_games: true,
      include_family_licenses: true,
    })
  );

  const ownedResponse = await fetchImpl(ownedUrl.href, {
    headers: { Accept: "application/json" },
  });
  if (!ownedResponse.ok) {
    throw new Error(
      `Steam GetOwnedGames error: ${ownedResponse.status} ${ownedResponse.statusText}`
    );
  }
  const ownedPayload = await ownedResponse.json();
  const rawOwnedGames = ownedPayload?.response?.games;
  if (!Array.isArray(rawOwnedGames)) {
    throw new Error(
      "Steam GetOwnedGames returned no games array. Ensure Steam Game Details are set to Public."
    );
  }

  let recentGames = [];
  try {
    const recentUrl = new URL(
      "https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v1/"
    );
    recentUrl.searchParams.set("key", apiKey);
    recentUrl.searchParams.set("steamid", resolvedId);
    recentUrl.searchParams.set("format", "json");
    const recentResponse = await fetchImpl(recentUrl.href, {
      headers: { Accept: "application/json" },
    });
    if (recentResponse.ok) {
      const recentPayload = await recentResponse.json();
      if (Array.isArray(recentPayload?.response?.games)) {
        recentGames = recentPayload.response.games;
      }
    }
  } catch {
    // Non-fatal: continue with owned + manual games if recently-played endpoint fails.
  }

  const profileUrl = vanityUrl
    ? `https://steamcommunity.com/id/${vanityUrl}`
    : `https://steamcommunity.com/profiles/${resolvedId}`;

  // Collect all candidate Steam AppIDs before truncating to maxGames so review metrics influence ranking.
  const allCandidates = buildSteamSnapshot(rawOwnedGames, {
    recentGames,
    extraGames,
    ratings,
    profileUrl,
    minMinutes,
    maxGames: Number.MAX_SAFE_INTEGER,
    excludeAppIds,
  });

  const steamAppIds = allCandidates.games
    .map(game => game.appId)
    .filter(id => Number.isInteger(id));

  const storeInfoMap = await fetchStoreItemInfo(steamAppIds, { fetchImpl });

  const ranked = buildSteamSnapshot(rawOwnedGames, {
    recentGames,
    extraGames,
    ratings,
    profileUrl,
    minMinutes,
    maxGames,
    excludeAppIds,
    storeInfoMap,
    generatedAt: allCandidates.generatedAt,
  });

  const finalSteamAppIds = ranked.games
    .map(game => game.appId)
    .filter(id => Number.isInteger(id));
  const achievementMap = await fetchPlayerAchievements(finalSteamAppIds, {
    apiKey,
    steamId: resolvedId,
    fetchImpl,
  });

  return buildSteamSnapshot(rawOwnedGames, {
    recentGames,
    extraGames,
    ratings,
    profileUrl,
    minMinutes,
    maxGames,
    excludeAppIds,
    storeInfoMap,
    achievementMap,
    generatedAt: allCandidates.generatedAt,
  });
}

export async function localizeSteamCovers(games, outputDir, fetchImpl = fetch) {
  const coversDir = path.join(outputDir, "covers");
  await mkdir(coversDir, { recursive: true });
  const localized = [...games];
  const queue = games.entries();

  async function worker() {
    for (const [index, game] of queue) {
      if (!/^https?:\/\//i.test(game.imageUrl)) continue;
      try {
        const response = await fetchImpl(game.imageUrl, {
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) continue;

        const webp = await sharp(Buffer.from(await response.arrayBuffer()))
          .resize({ width: 460, withoutEnlargement: true })
          .webp({ quality: 76, effort: 4 })
          .toBuffer();
        const hash = createHash("sha256")
          .update(webp)
          .digest("hex")
          .slice(0, 8);
        const safeId = String(game.id ?? game.appId ?? index).replace(
          /[^a-zA-Z0-9_-]+/g,
          "-"
        );
        const filename = `${safeId}-${hash}.webp`;
        await writeFile(path.join(coversDir, filename), webp);
        localized[index] = { ...game, imageUrl: `/steam/covers/${filename}` };
      } catch {
        // Keep this game's remote URL if its cover is unavailable or invalid.
      }
    }
  }

  await Promise.all(Array.from({ length: 8 }, worker));
  return localized;
}

export async function writeSteamArtifacts(
  snapshot,
  publicDir = "public",
  { localizeCovers = false, fetchImpl = fetch } = {}
) {
  const outputDir = path.join(publicDir, "steam");
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(outputDir, { recursive: true });
  const games = localizeCovers
    ? await localizeSteamCovers(snapshot.games, outputDir, fetchImpl)
    : snapshot.games;
  await writeFile(
    path.join(outputDir, "games.json"),
    JSON.stringify({ ...snapshot, games }),
    "utf8"
  );
}

async function main() {
  const strict = process.argv.includes("--strict");
  const apiKey = process.env.STEAM_API_KEY;
  if (!apiKey) {
    const message =
      "STEAM_API_KEY is not set; skipping public/steam/games.json generation (static fallback will be used).";
    if (strict) {
      throw new Error(message);
    }
    console.log(message);
    return;
  }

  const extraConfig = await loadExtraGamesConfig(
    process.env.STEAM_EXTRA_GAMES_PATH || DEFAULT_EXTRA_GAMES_PATH
  );
  const vanityUrl = process.env.STEAM_VANITY_URL || DEFAULT_VANITY_URL;
  const steamId = process.env.STEAM_ID || "";
  const minMinutes = Number.parseInt(
    process.env.STEAM_MIN_MINUTES || String(DEFAULT_MIN_MINUTES),
    10
  );
  const maxGames = Number.parseInt(
    process.env.STEAM_MAX_GAMES || String(DEFAULT_MAX_GAMES),
    10
  );
  const excludeAppIds =
    process.env.STEAM_EXCLUDE_APP_IDS !== undefined
      ? parseAppIdList(process.env.STEAM_EXCLUDE_APP_IDS)
      : [
          ...new Set([
            ...DEFAULT_EXCLUDE_APP_IDS,
            ...extraConfig.excludeAppIds,
          ]),
        ];

  const snapshot = await fetchSteamSnapshot({
    apiKey,
    steamId,
    vanityUrl,
    minMinutes: Number.isFinite(minMinutes) ? minMinutes : DEFAULT_MIN_MINUTES,
    maxGames: Number.isFinite(maxGames) ? maxGames : DEFAULT_MAX_GAMES,
    excludeAppIds,
    extraGames: extraConfig.games,
    ratings: extraConfig.ratings,
  });

  await writeSteamArtifacts(snapshot, "public", { localizeCovers: true });
  console.log(
    `Wrote ${snapshot.games.length} games to public/steam/games.json`
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch(error => {
    console.error("Failed to generate Steam snapshot:", error);
    process.exitCode = 1;
  });
}
