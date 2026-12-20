import { UnitType } from "@openfront/engine-api/game/GameTypes";
import {
  applyRailMarketModifier,
  calculateRailMarketCapacity,
  railMarketMultiplierBps,
  RAIL_MARKET_NEUTRAL_BPS,
  type RailMarketStationLike,
} from "@openfront/engine/game/RailMarket";
import { describe, expect, it } from "vitest";

function station(
  type: UnitType,
  level = 1,
  active = true,
  underConstruction = false,
): RailMarketStationLike {
  return {
    isActive: () => active,
    unit: {
      type: () => type,
      level: () => level,
      isUnderConstruction: () => underConstruction,
    },
  };
}

describe("RailMarket", () => {
  it("keeps the original payout for an empty or incomplete market", () => {
    expect(railMarketMultiplierBps(0, 0)).toBe(RAIL_MARKET_NEUTRAL_BPS);
    expect(railMarketMultiplierBps(0, 3)).toBe(RAIL_MARKET_NEUTRAL_BPS);
    expect(railMarketMultiplierBps(3, 0)).toBe(RAIL_MARKET_NEUTRAL_BPS);
  });

  it("keeps payouts unchanged when supply and demand are balanced", () => {
    expect(railMarketMultiplierBps(4, 4)).toBe(10_000);
    expect(
      applyRailMarketModifier(1_000n, [
        station(UnitType.Factory, 2),
        station(UnitType.City, 4),
      ]),
    ).toBe(1_000n);
  });

  it("reduces payouts when production exceeds local demand", () => {
    expect(railMarketMultiplierBps(4, 2)).toBe(9_250);
    expect(
      applyRailMarketModifier(1_000n, [
        station(UnitType.Factory, 2),
        station(UnitType.City, 2),
      ]),
    ).toBe(925n);
  });

  it("adds a limited bonus when demand exceeds local production", () => {
    expect(railMarketMultiplierBps(2, 4)).toBe(10_250);
    expect(
      applyRailMarketModifier(1_000n, [
        station(UnitType.Factory),
        station(UnitType.City, 2),
        station(UnitType.Port),
      ]),
    ).toBe(1_025n);
  });

  it("caps the scarcity bonus", () => {
    expect(railMarketMultiplierBps(1, 1_000)).toBe(10_500);
  });

  it("weights factories, cities and ports by level and market role", () => {
    expect(
      calculateRailMarketCapacity([
        station(UnitType.Factory, 2),
        station(UnitType.City),
        station(UnitType.Port),
      ]),
    ).toEqual({ supply: 4, demand: 3 });
  });

  it("ignores inactive and unfinished stations", () => {
    expect(
      calculateRailMarketCapacity([
        station(UnitType.Factory, 3, false),
        station(UnitType.City, 4, true, true),
        station(UnitType.Port, 2),
      ]),
    ).toEqual({ supply: 0, demand: 4 });
  });

  it("does not alter zero or negative payouts", () => {
    const market = [station(UnitType.Factory), station(UnitType.City, 3)];
    expect(applyRailMarketModifier(0n, market)).toBe(0n);
    expect(applyRailMarketModifier(-100n, market)).toBe(-100n);
  });
});
