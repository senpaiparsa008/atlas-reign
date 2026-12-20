import { GameMapType } from "@openfront/engine-api/game/GameTypes";
import { afterEach, describe, expect, it } from "vitest";
import {
  getRecentMaps,
  RECENT_MAP_LIMIT,
  recordRecentMap,
} from "../../../src/client/components/map/MapRecents";

describe("MapRecents", () => {
  afterEach(() => localStorage.clear());

  it("stores the most recently selected map first and removes duplicates", () => {
    recordRecentMap(GameMapType.World);
    recordRecentMap(GameMapType.Africa);
    recordRecentMap(GameMapType.World);

    expect(getRecentMaps().slice(0, 2)).toEqual([
      GameMapType.World,
      GameMapType.Africa,
    ]);
  });

  it("ignores invalid entries and caps the stored history", () => {
    const maps = Object.values(GameMapType).slice(0, RECENT_MAP_LIMIT + 2);
    localStorage.setItem("map-recent", JSON.stringify(["not-a-map", ...maps]));

    expect(getRecentMaps()).toEqual(maps.slice(0, RECENT_MAP_LIMIT));
  });

  it("returns an empty list for malformed storage", () => {
    localStorage.setItem("map-recent", "{broken");
    expect(getRecentMaps()).toEqual([]);
  });
});
