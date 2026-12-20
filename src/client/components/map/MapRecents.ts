import { GameMapType } from "@openfront/engine-api/game/GameTypes";

const RECENT_MAPS_KEY = "map-recent";
export const RECENT_MAP_LIMIT = 8;

const validMaps = new Set<string>(Object.values(GameMapType));

export function getRecentMaps(): GameMapType[] {
  try {
    const raw = localStorage.getItem(RECENT_MAPS_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<GameMapType>();
    const recent: GameMapType[] = [];
    for (const value of parsed) {
      if (typeof value !== "string" || !validMaps.has(value)) continue;
      const map = value as GameMapType;
      if (seen.has(map)) continue;
      seen.add(map);
      recent.push(map);
      if (recent.length >= RECENT_MAP_LIMIT) break;
    }
    return recent;
  } catch {
    return [];
  }
}

export function recordRecentMap(map: GameMapType): GameMapType[] {
  const recent = [map, ...getRecentMaps().filter((item) => item !== map)].slice(
    0,
    RECENT_MAP_LIMIT,
  );
  try {
    localStorage.setItem(RECENT_MAPS_KEY, JSON.stringify(recent));
  } catch {
    // The map picker still works when storage is unavailable or full.
  }
  return recent;
}
