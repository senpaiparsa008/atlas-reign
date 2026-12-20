// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  applyAtlasTheme,
  initializeAtlasTheme,
} from "../../src/client/AtlasTheme";
import { UserSettings } from "../../src/client/UserSettings";

afterEach(() => {
  document.documentElement.removeAttribute("style");
  document.documentElement.removeAttribute("data-atlas-theme");
  document.querySelectorAll("o-modal").forEach((modal) => {
    (modal as HTMLElement).removeAttribute("style");
  });
  localStorage.clear();
  const statics = UserSettings as unknown as {
    cache: Map<string, string | null>;
    playerId: string | null;
  };
  statics.cache.clear();
  statics.playerId = null;
});

describe("Atlas Reign theme application", () => {
  it("applies the selected palette to the page and modal hosts", () => {
    const modal = document.createElement("o-modal") as HTMLElement;
    document.body.appendChild(modal);

    applyAtlasTheme("solaris", "#F0B35B", "#211A25");

    expect(
      document.documentElement.style.getPropertyValue("--color-malibu-blue"),
    ).toBe("#F0B35B");
    expect(
      document.documentElement.style.getPropertyValue("--color-deep-navy"),
    ).toBe("#211A25");
    expect(
      document.documentElement.style.getPropertyValue("--primaryColorHover"),
    ).toBe("#F0B35B");
    expect(
      document.documentElement.style.getPropertyValue(
        "--shadow-malibu-blue-pill",
      ),
    ).toContain("rgba(240, 179, 91, 0.35)");
    expect(
      document.documentElement.style.getPropertyValue(
        "--shadow-lobby-card-hover",
      ),
    ).toContain("#F0B35B");
    expect(modal.style.getPropertyValue("--color-malibu-blue")).toBe("#F0B35B");
    expect(modal.style.getPropertyValue("--color-deep-navy")).toBe("#211A25");
    expect(document.documentElement.dataset.atlasTheme).toBe("solaris");

    modal.remove();
  });

  it.each([
    ["emerald", "#16A085", "#103B35"],
    ["crimson", "#E05260", "#191B22"],
    ["amethyst", "#B99AE8", "#241638"],
  ] as const)("stores and restores the %s preset", (theme, accent, surface) => {
    const settings = new UserSettings();
    settings.setAtlasTheme(theme);
    settings.setAtlasThemeAccent(accent);
    settings.setAtlasThemeSurface(surface);

    initializeAtlasTheme();

    expect(settings.atlasTheme()).toBe(theme);
    expect(document.documentElement.dataset.atlasTheme).toBe(theme);
    expect(
      document.documentElement.style.getPropertyValue("--color-malibu-blue"),
    ).toBe(accent);
    expect(
      document.documentElement.style.getPropertyValue("--color-surface"),
    ).toBe(surface);
  });

  it("restores the saved theme during client initialization", () => {
    const settings = new UserSettings();
    settings.setAtlasTheme("verdant");
    settings.setAtlasThemeAccent("#69D49B");
    settings.setAtlasThemeSurface("#0B201A");

    initializeAtlasTheme();

    expect(document.documentElement.dataset.atlasTheme).toBe("verdant");
    expect(
      document.documentElement.style.getPropertyValue("--color-malibu-blue"),
    ).toBe("#69D49B");
    expect(
      document.documentElement.style.getPropertyValue("--color-surface"),
    ).toBe("#0B201A");
  });
});
