import { describe, expect, it } from "vitest";
import {
  buildCascadingRows,
  buildCompactMosaicRows,
  type SteamGame,
} from "./steamMosaicLayout";

function makeGame(id: number): SteamGame {
  return {
    name: `Game ${id}`,
    imageUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,
    storeUrl: `https://store.steampowered.com/app/${id}/`,
  };
}

describe("buildCascadingRows", () => {
  it("handles an empty game list cleanly", () => {
    expect(buildCascadingRows([])).toEqual([]);
  });

  it("preserves snapshot order across the 2-3-4-5-6 cascade", () => {
    const games = Array.from({ length: 20 }, (_, i) => makeGame(20 - i));
    const rows = buildCascadingRows(games);
    expect(rows.map(r => r.items.length)).toEqual([2, 3, 4, 5, 6]);
    expect(rows.flatMap(row => row.items.map(item => item.game))).toEqual(
      games
    );
  });

  it("balances tail rows so the final row never becomes a sparse orphan", () => {
    // 20 + 7 = 27 games -> tail of 7 splits into 4 and 3 (or 13 -> 6, 7? Wait: 2+3+4+5=14, tail=13 -> ceil(13/6)=3 rows -> [5, 4, 4])
    const games = Array.from({ length: 72 }, (_, i) => makeGame(i + 1));
    const rows = buildCascadingRows(games);
    const totalPlaced = rows.reduce((sum, r) => sum + r.items.length, 0);
    expect(totalPlaced).toBe(72);
    expect(rows.slice(0, 4).map(r => r.items.length)).toEqual([2, 3, 4, 5]);
    const tailSizes = rows.slice(4).map(r => r.items.length);
    // Every tail row should have 5 or 6 items — no sparse 1- or 2-item orphan row.
    expect(tailSizes.every(size => size >= 5 && size <= 6)).toBe(true);
  });
});

describe("buildCompactMosaicRows", () => {
  it("produces flush 2-hero + 3-tile rows for 20 games with zero orphans", () => {
    const games = Array.from({ length: 20 }, (_, i) => makeGame(20 - i));
    const rows = buildCompactMosaicRows(games);
    expect(rows.map(r => r.items.length)).toEqual([2, 3, 3, 3, 3, 3, 3]);
    expect(rows.flatMap(row => row.items.map(item => item.game))).toEqual(
      games
    );
  });

  it("distributes arbitrary counts into balanced 2- or 3-tile rows", () => {
    const games = Array.from({ length: 72 }, (_, i) => makeGame(i + 1));
    const rows = buildCompactMosaicRows(games);
    const total = rows.reduce((sum, r) => sum + r.items.length, 0);
    expect(total).toBe(72);
    expect(rows[0].items).toHaveLength(2);
    expect(
      rows.slice(1).every(r => r.items.length >= 2 && r.items.length <= 3)
    ).toBe(true);
  });
});
