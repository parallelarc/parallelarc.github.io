/* eslint-env node */
/* eslint camelcase: "off" */
import { createHash } from "node:crypto";
import sharp from "sharp";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  buildSteamSnapshot,
  computeGameWeight,
  fetchSteamSnapshot,
  parseAppIdList,
  resolveSteamId,
  writeSteamArtifacts,
} from "./generate-steam-json.mjs";
import { sanitizeSteamFile } from "./public-steam.mjs";

test("parseAppIdList handles defaults, empty strings, and comma lists", () => {
  assert.deepEqual(parseAppIdList(undefined), [431960, 1281930]);
  assert.deepEqual(parseAppIdList(""), []);
  assert.deepEqual(
    parseAppIdList(" 431960, invalid, 1281930 "),
    [431960, 1281930]
  );
});

test("computeGameWeight excludes playtime hours and combines reviews, recency, and personal rating", () => {
  const nowMs = Date.parse("2026-12-13T00:00:00.000Z");

  // Same reviews & recency -> playtime hours must NOT change the score.
  const shortClassic = computeGameWeight({
    playtimeHours: 8,
    reviewCount: 100000,
    percentPositive: 97,
    lastPlayedAt: "2025-01-01T00:00:00.000Z",
    nowMs,
  });
  const longGame = computeGameWeight({
    playtimeHours: 800,
    reviewCount: 100000,
    percentPositive: 97,
    lastPlayedAt: "2025-01-01T00:00:00.000Z",
    nowMs,
  });
  assert.equal(shortClassic, longGame);

  // Recently played game scores higher than an older equal-review game.
  const recentWeight = computeGameWeight({
    playtime2WeeksMinutes: 60,
    lastPlayedAt: "2026-12-12T00:00:00.000Z",
    reviewCount: 50000,
    percentPositive: 95,
    nowMs,
  });
  const oldWeight = computeGameWeight({
    playtime2WeeksMinutes: 0,
    lastPlayedAt: "2023-01-01T00:00:00.000Z",
    reviewCount: 50000,
    percentPositive: 95,
    nowMs,
  });
  assert.ok(recentWeight > oldWeight * 1.5);

  const highCommunity = computeGameWeight({
    reviewCount: 200000,
    percentPositive: 97,
    nowMs,
  });
  const lowCommunity = computeGameWeight({
    reviewCount: 200,
    percentPositive: 60,
    nowMs,
  });
  assert.ok(highCommunity > lowCommunity * 2);

  const masterpiece = computeGameWeight({
    reviewCount: 50000,
    percentPositive: 95,
    personalRating: 10,
    nowMs,
  });
  const neutral = computeGameWeight({
    reviewCount: 50000,
    percentPositive: 95,
    personalRating: 7,
    nowMs,
  });
  const disliked = computeGameWeight({
    reviewCount: 50000,
    percentPositive: 95,
    personalRating: 4,
    nowMs,
  });
  assert.ok(masterpiece > neutral && neutral > disliked);
});

test("buildSteamSnapshot boosts recency, merges family-shared & manual extras, and applies ratings map", () => {
  const generatedAt = "2026-12-13T00:00:00.000Z";
  const dec12Unix = Math.floor(Date.parse("2026-12-12T00:00:00.000Z") / 1000);
  const oldUnix = Math.floor(Date.parse("2023-01-01T00:00:00.000Z") / 1000);

  const snapshot = buildSteamSnapshot(
    [
      { appid: 431960, name: "Wallpaper Engine", playtime_forever: 60000 },
      {
        appid: 646570,
        name: "Slay the Spire",
        playtime_forever: 6000,
        rtime_last_played: oldUnix,
      },
      {
        appid: 3285880,
        name: "MONOMOON",
        playtime_forever: 1500,
        playtime_2weeks: 1200,
        rtime_last_played: dec12Unix,
      },
      { appid: 367520, name: "Hollow Knight", playtime_forever: 90 },
    ],
    {
      recentGames: [
        {
          appid: 1799840,
          name: "Queen's Domain",
          playtime_forever: 300,
          playtime_2weeks: 300,
        },
      ],
      extraGames: [
        {
          appId: 504230,
          playtimeHours: 45,
          lastPlayed: "2026-10-01",
          source: "steam-family",
        },
        {
          id: "zelda-totk",
          name: "The Legend of Zelda: Tears of the Kingdom",
          platform: "Nintendo Switch",
          playtimeHours: 140,
          lastPlayed: "2026-06-01",
          personalRating: 10,
          imageUrl: "/profile-media/games/zelda-totk.jpg",
          storeUrl:
            "https://www.nintendo.com/us/store/products/the-legend-of-zelda-tears-of-the-kingdom-switch/",
        },
      ],
      ratings: {
        504230: 9.5,
      },
      storeInfoMap: new Map([
        [
          504230,
          {
            name: "Celeste",
            reviewCount: 100000,
            percentPositive: 97,
            headerUrl:
              "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/504230/abc/header.jpg",
          },
        ],
      ]),
      minMinutes: 120,
      maxGames: 10,
      generatedAt,
    }
  );

  const monomoonIdx = snapshot.games.findIndex(g => g.name === "MONOMOON");
  const spireIdx = snapshot.games.findIndex(g => g.name === "Slay the Spire");
  assert.ok(monomoonIdx >= 0 && spireIdx >= 0 && monomoonIdx < spireIdx);

  assert.equal(snapshot.generatedAt, "2026-12-13");
  assert.equal(snapshot.games.length, 5);
  assert.ok(snapshot.games.some(g => g.name === "Queen's Domain"));
  assert.ok(!snapshot.games.some(g => g.name === "Hollow Knight"));
  for (const game of snapshot.games) {
    assert.deepEqual(
      Object.keys(game).filter(
        key =>
          ![
            "name",
            "platform",
            "imageUrl",
            "storeUrl",
            "percentPositive",
            "reviewCount",
            "personalRating",
          ].includes(key)
      ),
      []
    );
  }

  const celeste = snapshot.games.find(g => g.name === "Celeste");
  assert.equal(celeste?.name, "Celeste");
  assert.equal(celeste?.personalRating, 9.5);
  assert.equal(celeste?.reviewCount, 100000);
  assert.equal(celeste?.percentPositive, 97);

  const zelda = snapshot.games.find(g => g.platform === "Nintendo Switch");
  assert.equal(zelda?.platform, "Nintendo Switch");
  assert.equal(zelda?.personalRating, 10);
});

test("selects games using private inputs, then preserves the wall's order for ties", () => {
  const snapshot = buildSteamSnapshot(
    [
      { appid: 3, name: "Third", playtime_forever: 300 },
      { appid: 2, name: "Second", playtime_forever: 600 },
      { appid: 1, name: "First", playtime_forever: 400 },
    ],
    { maxGames: 2 }
  );
  assert.deepEqual(
    snapshot.games.map(game => game.name),
    ["First", "Second"]
  );
});

test("only visible fields survive publication or a legacy file migration", async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "steam-private-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "steam/games.json");
  const visible = {
    name: "Example",
    platform: "Steam",
    imageUrl: "/steam/covers/example.webp",
    storeUrl: "https://store.steampowered.com/app/42/",
    percentPositive: 0,
    reviewCount: 123,
    personalRating: 9,
  };
  const legacy = {
    generatedAt: "2026-12-13T23:59:00.000Z",
    totalHours: 40,
    totalGames: 100,
    profileUrl: "https://example.test/player",
    games: [
      {
        ...visible,
        id: "steam:42",
        appId: 42,
        source: "steam-family",
        weight: 3,
        playtimeMinutes: 2400,
        playtimeHours: 40,
        playtime2WeeksMinutes: 90,
        lastPlayedAt: "2026-12-12",
        achievements: { unlocked: 5, total: 5 },
        internalNotes: "private",
      },
      {
        name: "Other",
        imageUrl: "/other.webp",
        reviewCount: 0,
        achievements: { unlocked: 2, total: 5 },
        weight: 1,
      },
    ],
  };
  const expected = {
    generatedAt: "2026-12-13",
    games: [
      { ...visible, isPerfect: true },
      { name: "Other", imageUrl: "/other.webp" },
    ],
  };
  await sanitizeSteamFile(dir);
  await mkdir(path.dirname(file));
  await writeFile(file, JSON.stringify(legacy));
  await sanitizeSteamFile(dir);
  await sanitizeSteamFile(dir);
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")), expected);
  await writeSteamArtifacts(legacy, dir);
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")), expected);
});

test("resolveSteamId skips network call for 17-digit SteamID64 and resolves vanity URLs", async () => {
  const direct = await resolveSteamId({
    apiKey: "fake-key",
    steamId: "76561198000000001",
    fetchImpl: async () => {
      throw new Error("should not call fetch");
    },
  });
  assert.equal(direct, "76561198000000001");

  const resolved = await resolveSteamId({
    apiKey: "fake-key",
    vanityUrl: "parallelarc",
    fetchImpl: async input => {
      const url = new URL(input);
      assert.equal(url.searchParams.get("vanityurl"), "parallelarc");
      assert.equal(url.searchParams.get("key"), "fake-key");
      return new Response(
        JSON.stringify({
          response: { success: 1, steamid: "76561198000000002" },
        })
      );
    },
  });
  assert.equal(resolved, "76561198000000002");
});

test("fetchSteamSnapshot fetches owned, recent, and store reviews/assets, then writes JSON", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "steam-artifacts-"));
  try {
    const calls = [];
    const snapshot = await fetchSteamSnapshot({
      apiKey: "fake-key",
      vanityUrl: "parallelarc",
      fetchImpl: async input => {
        const url = new URL(input);
        calls.push(url.pathname);
        if (url.pathname.includes("ResolveVanityURL")) {
          return new Response(
            JSON.stringify({
              response: { success: 1, steamid: "76561198000000002" },
            })
          );
        }
        if (url.pathname.includes("GetRecentlyPlayedGames")) {
          return new Response(JSON.stringify({ response: { games: [] } }));
        }
        if (url.pathname.includes("IStoreBrowseService")) {
          return new Response(
            JSON.stringify({
              response: {
                store_items: [
                  {
                    appid: 881100,
                    name: "Noita",
                    assets: {
                      asset_url_format:
                        "steam/apps/881100/${FILENAME}?t=1700000000",
                      header: "abc123/header.jpg",
                    },
                    reviews: {
                      summary_filtered: {
                        review_count: 68000,
                        percent_positive: 95,
                      },
                    },
                  },
                ],
              },
            })
          );
        }
        if (url.pathname.includes("GetPlayerAchievements")) {
          const appId = Number(url.searchParams.get("appid"));
          if (appId === 881100) {
            return new Response(
              JSON.stringify({
                playerstats: {
                  achievements: [{ achieved: 1 }, { achieved: 1 }],
                },
              })
            );
          }
          return new Response(
            JSON.stringify({
              playerstats: {
                achievements: [{ achieved: 1 }, { achieved: 0 }],
              },
            })
          );
        }
        const inputJson = JSON.parse(
          url.searchParams.get("input_json") || "{}"
        );
        assert.equal(inputJson.steamid, "76561198000000002");
        assert.equal(inputJson.include_family_licenses, true);
        return new Response(
          JSON.stringify({
            response: {
              game_count: 2,
              games: [
                { appid: 881100, name: "Noita", playtime_forever: 7200 },
                {
                  appid: 1245620,
                  name: "ELDEN RING",
                  playtime_forever: 6000,
                  family_shared: true,
                },
              ],
            },
          })
        );
      },
    });
    assert.equal(calls.length, 6);
    await writeSteamArtifacts(snapshot, dir);
    const written = JSON.parse(
      await readFile(path.join(dir, "steam/games.json"), "utf8")
    );
    assert.equal(written.games.length, 2);
    assert.equal(written.games[0].reviewCount, 68000);
    assert.equal(written.games[0].percentPositive, 95);
    assert.deepEqual(Object.keys(written).sort(), ["games", "generatedAt"]);
    assert.deepEqual(written, snapshot);
    assert.equal(written.games[0].isPerfect, true);
    assert.equal(written.games[1].isPerfect, undefined);
    assert.equal(written.games[1].name, "ELDEN RING");
    assert.equal(
      written.games[0].imageUrl,
      "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/881100/abc123/header.jpg?t=1700000000"
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("writes content-hashed WebP covers and skips local images", async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "steam-covers-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const png = await sharp({
    create: { width: 32, height: 16, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  const games = [
    { name: "Remote", imageUrl: "https://example.test/header.png" },
    { name: "Local", imageUrl: "/profile-media/steam_mosaic.webp" },
  ];
  const calls = [];
  await writeSteamArtifacts({ games }, dir, {
    localizeCovers: true,
    fetchImpl: async url => {
      calls.push(url);
      return new Response(png);
    },
  });

  assert.deepEqual(calls, [games[0].imageUrl]);
  const written = JSON.parse(
    await readFile(path.join(dir, "steam/games.json"), "utf8")
  );
  assert.deepEqual(written.games[1], games[1]);
  const url = written.games[0].imageUrl;
  assert.match(url, /^\/steam\/covers\/[a-f0-9]{16}\.webp$/);
  const webp = await readFile(path.join(dir, url));
  const hash = createHash("sha256").update(webp).digest("hex").slice(0, 16);
  assert.equal(url, `/steam/covers/${hash}.webp`);
  const { format, width, height } = await sharp(webp).metadata();
  assert.deepEqual([format, width, height], ["webp", 32, 16]);
});

test("keeps remote URLs on HTTP, decode, and network failures", async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "steam-fallback-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const games = ["http", "broken", "offline"].map(id => ({
    name: id,
    imageUrl: `http://example.test/${id}`,
  }));
  const calls = [];
  await writeSteamArtifacts({ games }, dir, {
    localizeCovers: true,
    fetchImpl: async url => {
      calls.push(url);
      if (url.endsWith("/offline")) throw new Error("Offline");
      if (url.endsWith("/http")) return new Response(null, { status: 500 });
      return new Response("not an image");
    },
  });
  assert.deepEqual(calls.sort(), games.map(game => game.imageUrl).sort());
  const written = JSON.parse(
    await readFile(path.join(dir, "steam/games.json"), "utf8")
  );
  assert.deepEqual(written.games, games);
});
