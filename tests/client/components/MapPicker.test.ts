import {
  CustomGameMap,
  GameMapType,
} from "@openfront/engine-api/game/GameTypes";
import { html } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MapPicker } from "../../../src/client/components/map/MapPicker";

describe("MapPicker", () => {
  beforeEach(() => {
    // The map cards load their thumbnails as they scroll into view.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    localStorage.removeItem("map-recent");
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  async function mount(): Promise<MapPicker> {
    const el = new MapPicker();
    el.customTab = html`<div data-custom-content></div>`;
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  it("showCustomTab brings Custom back while the map is already custom", async () => {
    const el = await mount();
    el.selectedMap = CustomGameMap;
    await el.updateComplete;
    expect(el.querySelector("[data-custom-content]")).not.toBeNull();

    // The player looks at another tab, the map staying custom.
    (el.querySelector('[role="tab"]') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.querySelector("[data-custom-content]")).toBeNull();

    el.showCustomTab();
    await el.updateComplete;
    expect(el.querySelector("[data-custom-content]")).not.toBeNull();
  });

  it("adds a selected map to the Recent tab", async () => {
    const el = await mount();
    const access = el as unknown as {
      handleMapSelection(map: GameMapType): void;
      activeTab: string;
    };
    access.handleMapSelection(GameMapType.World);
    access.activeTab = "recent";
    await el.updateComplete;

    const recentMap = el.querySelector("map-display") as
      | (HTMLElement & { mapKey?: string })
      | null;
    expect(recentMap).not.toBeNull();
    expect(recentMap?.mapKey).toBe(GameMapType.World);
  });
});
