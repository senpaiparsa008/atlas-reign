export interface AtlasPanelStyle {
  fill: number;
  blur: number;
  radius: number;
  tint: number;
}

const STORAGE_KEY = "settings.atlasPanelStyle";
export const DEFAULT_ATLAS_PANEL_STYLE: AtlasPanelStyle = {
  fill: 90,
  blur: 4,
  radius: 20,
  tint: 0,
};

function clamp(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}

export function readAtlasPanelStyle(): AtlasPanelStyle {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ATLAS_PANEL_STYLE };
    const parsed = JSON.parse(raw) as Partial<AtlasPanelStyle>;
    return {
      fill: clamp(parsed.fill, 45, 100, DEFAULT_ATLAS_PANEL_STYLE.fill),
      blur: clamp(parsed.blur, 0, 16, DEFAULT_ATLAS_PANEL_STYLE.blur),
      radius: clamp(parsed.radius, 0, 28, DEFAULT_ATLAS_PANEL_STYLE.radius),
      tint: clamp(parsed.tint, 0, 16, DEFAULT_ATLAS_PANEL_STYLE.tint),
    };
  } catch {
    return { ...DEFAULT_ATLAS_PANEL_STYLE };
  }
}

/** Applies validated appearance values to the shared in-game HUD tokens. */
export function applyAtlasPanelStyle(style: AtlasPanelStyle): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--hud-panel-fill", `${style.fill}%`);
  root.style.setProperty("--backdrop-blur-hud", `${style.blur}px`);
  root.style.setProperty("--radius-hud-modal", `${style.radius}px`);
  root.style.setProperty("--atlas-panel-radius", `${style.radius}px`);
  root.style.setProperty("--atlas-panel-tint", `${style.tint}%`);
}

/** Restores the saved panel appearance before the player enters a match. */
export function initializeAtlasPanelStyle(): void {
  applyAtlasPanelStyle(readAtlasPanelStyle());
}

export function saveAtlasPanelStyle(style: AtlasPanelStyle): void {
  applyAtlasPanelStyle(style);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(style));
  } catch {
    // The live appearance still works when storage is unavailable.
  }
}
