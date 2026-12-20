import { UserSettings, type AtlasThemeId } from "./UserSettings";

export interface AtlasThemePalette {
  accent: string;
  surface: string;
}

export const ATLAS_THEME_PRESETS: Record<
  Exclude<AtlasThemeId, "custom">,
  AtlasThemePalette
> = {
  abyss: { accent: "#37D9D0", surface: "#071522" },
  tidal: { accent: "#3FA9F5", surface: "#081A2B" },
  solaris: { accent: "#F0B35B", surface: "#211A25" },
  verdant: { accent: "#69D49B", surface: "#0B201A" },
  emerald: { accent: "#16A085", surface: "#103B35" },
  crimson: { accent: "#E05260", surface: "#191B22" },
  amethyst: { accent: "#B99AE8", surface: "#241638" },
};

function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

function rgbFromHex(hex: string): string {
  const value = hex.slice(1);
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  return `${red}, ${green}, ${blue}`;
}

function setThemeVariables(
  element: HTMLElement,
  accent: string,
  surface: string,
): void {
  const rgb = rgbFromHex(accent);
  element.style.setProperty("--color-malibu-blue", accent);
  element.style.setProperty("--color-aquarius", accent);
  element.style.setProperty("--color-bright-blue", accent);
  element.style.setProperty("--color-deep-navy", surface);
  element.style.setProperty("--color-surface", surface);
  element.style.setProperty("--atlas-theme-accent", accent);
  element.style.setProperty("--atlas-theme-surface", surface);
  element.style.setProperty(
    "--shadow-malibu-blue",
    `0 0 15px rgba(${rgb}, 0.22)`,
  );
  element.style.setProperty(
    "--shadow-malibu-blue-soft",
    `0 0 12px rgba(${rgb}, 0.18)`,
  );
  element.style.setProperty(
    "--shadow-malibu-blue-strong",
    `0 0 15px rgba(${rgb}, 0.3)`,
  );
  element.style.setProperty(
    "--shadow-malibu-blue-pill",
    `0 0 6px rgba(${rgb}, 0.35)`,
  );
  element.style.setProperty(
    "--shadow-malibu-blue-ring-sm",
    `0 0 0 4px rgba(${rgb}, 0.2)`,
  );
  element.style.setProperty(
    "--shadow-malibu-blue-ring-lg",
    `0 0 0 6px rgba(${rgb}, 0.3)`,
  );
  element.style.setProperty(
    "--shadow-lobby-card-hover",
    `0 0 0 2px ${accent}, 0 0 20px rgba(${rgb}, 0.5)`,
  );
  element.style.setProperty(
    "--shadow-action-card-hover",
    `0 0 0 1px ${accent}, 0 0 12px rgba(${rgb}, 0.35)`,
  );
  element.style.setProperty("--primaryColorHover", accent);
  element.style.setProperty("--secondaryColor", accent);
  element.style.setProperty("--secondaryColorHover", accent);
  element.style.setProperty("--primaryColorHoverDark", accent);
  element.style.setProperty("--secondaryColorDark", accent);
  element.style.setProperty("--secondaryColorHoverDark", accent);
}

/** Applies the palette to the page and modal hosts that carry their own theme tokens. */
export function applyAtlasTheme(
  theme: AtlasThemeId,
  accentOverride?: string,
  surfaceOverride?: string,
): void {
  if (typeof document === "undefined") return;
  const preset =
    theme === "custom" ? ATLAS_THEME_PRESETS.abyss : ATLAS_THEME_PRESETS[theme];
  const accent =
    accentOverride && isHexColor(accentOverride)
      ? accentOverride.toUpperCase()
      : preset.accent;
  const surface =
    surfaceOverride && isHexColor(surfaceOverride)
      ? surfaceOverride.toUpperCase()
      : preset.surface;
  const hosts = [
    document.documentElement,
    ...Array.from(document.querySelectorAll<HTMLElement>("o-modal")),
  ];
  for (const host of hosts) {
    setThemeVariables(host, accent, surface);
  }
  document.documentElement.dataset.atlasTheme = theme;
}

export function initializeAtlasTheme(
  settings: UserSettings = new UserSettings(),
): void {
  applyAtlasTheme(
    settings.atlasTheme(),
    settings.atlasThemeAccent(),
    settings.atlasThemeSurface(),
  );
}
