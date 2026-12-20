import { UnitType } from "@openfront/engine-api/game/GameTypes";

/**
 * A station-shaped view of the existing simulation objects. Keeping the
 * market calculation on this small interface makes it deterministic and easy
 * to test without adding another persisted game subsystem.
 */
export interface RailMarketStationLike {
  unit: {
    type(): UnitType;
    level(): number;
    isUnderConstruction(): boolean;
  };
  isActive(): boolean;
}

export interface RailMarketCapacity {
  /** Factory output capacity; each factory level contributes two units. */
  supply: number;
  /** City demand plus the higher-throughput demand of ports. */
  demand: number;
}

export const RAIL_MARKET_NEUTRAL_BPS = 10_000;
const MIN_MARKET_BPS = 8_500;
const MAX_MARKET_BPS = 10_500;

/**
 * Calculate current supply and demand from one connected rail cluster.
 * Factories provide supply, cities consume one unit per level, and ports
 * consume two because they connect the rail market to maritime trade.
 */
export function calculateRailMarketCapacity(
  stations: Iterable<RailMarketStationLike>,
): RailMarketCapacity {
  let supply = 0;
  let demand = 0;

  for (const station of stations) {
    if (!station.isActive() || station.unit.isUnderConstruction()) {
      continue;
    }

    const level = Math.max(1, Math.floor(station.unit.level()));
    switch (station.unit.type()) {
      case UnitType.Factory:
        supply += level * 2;
        break;
      case UnitType.City:
        demand += level;
        break;
      case UnitType.Port:
        demand += level * 2;
        break;
    }
  }

  return { supply, demand };
}

/**
 * Return the market's payout multiplier in basis points.
 *
 * A balanced market pays the original amount. Excess supply can lower income
 * by at most 15%; demand above supply can raise it by at most 5%. An empty
 * market stays neutral so existing maps and isolated stations keep their
 * original economy.
 */
export function railMarketMultiplierBps(
  supply: number,
  demand: number,
): number {
  if (
    !Number.isSafeInteger(supply) ||
    !Number.isSafeInteger(demand) ||
    supply <= 0 ||
    demand <= 0
  ) {
    return RAIL_MARKET_NEUTRAL_BPS;
  }

  if (demand <= supply) {
    const multiplier =
      MIN_MARKET_BPS + Math.floor(1_500 * (demand / supply));
    return Math.max(
      MIN_MARKET_BPS,
      Math.min(RAIL_MARKET_NEUTRAL_BPS, multiplier),
    );
  }

  const scarcityBonus = Math.round(500 * ((demand - supply) / demand));
  return Math.min(MAX_MARKET_BPS, RAIL_MARKET_NEUTRAL_BPS + scarcityBonus);
}

/** Apply the connected cluster's market conditions to a train-stop payout. */
export function applyRailMarketModifier(
  gold: bigint,
  stations: Iterable<RailMarketStationLike>,
): bigint {
  if (gold <= 0n) return gold;

  const { supply, demand } = calculateRailMarketCapacity(stations);
  const multiplier = railMarketMultiplierBps(supply, demand);
  if (multiplier === RAIL_MARKET_NEUTRAL_BPS) return gold;

  // BigInt arithmetic keeps high-value payouts exact and deterministic.
  return (gold * BigInt(multiplier) + 5_000n) / 10_000n;
}
