import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { translateText } from "../Utils";

interface AtlasPanelStyle {
  fill: number;
  blur: number;
  radius: number;
  tint: number;
}

const STORAGE_KEY = "settings.atlasPanelStyle";
const DEFAULT_STYLE: AtlasPanelStyle = {
  fill: 90,
  blur: 4,
  radius: 20,
  tint: 0,
};

const PRESETS: Record<"balanced" | "glass" | "compact", AtlasPanelStyle> = {
  balanced: DEFAULT_STYLE,
  glass: { fill: 58, blur: 12, radius: 24, tint: 8 },
  compact: { fill: 100, blur: 0, radius: 8, tint: 0 },
};

function clamp(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}

function readStyle(): AtlasPanelStyle {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STYLE };
    const parsed = JSON.parse(raw) as Partial<AtlasPanelStyle>;
    return {
      fill: clamp(parsed.fill, 45, 100, DEFAULT_STYLE.fill),
      blur: clamp(parsed.blur, 0, 16, DEFAULT_STYLE.blur),
      radius: clamp(parsed.radius, 0, 28, DEFAULT_STYLE.radius),
      tint: clamp(parsed.tint, 0, 16, DEFAULT_STYLE.tint),
    };
  } catch {
    return { ...DEFAULT_STYLE };
  }
}

/** Applies a validated, local-only panel appearance profile to HUD tokens. */
export function applyAtlasPanelStyle(style: AtlasPanelStyle): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--hud-panel-fill", `${style.fill}%`);
  root.style.setProperty("--backdrop-blur-hud", `${style.blur}px`);
  root.style.setProperty("--radius-hud-modal", `${style.radius}px`);
  root.style.setProperty("--atlas-panel-radius", `${style.radius}px`);
  root.style.setProperty("--atlas-panel-tint", `${style.tint}%`);
}

@customElement("atlas-panel-studio")
export class AtlasPanelStudio extends LitElement {
  private panelStyle: AtlasPanelStyle = { ...DEFAULT_STYLE };

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.panelStyle = readStyle();
    applyAtlasPanelStyle(this.panelStyle);
  }

  private update(key: keyof AtlasPanelStyle, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value)) return;
    this.panelStyle = { ...this.panelStyle, [key]: value };
    this.save();
  }

  private choosePreset(name: keyof typeof PRESETS): void {
    this.panelStyle = { ...PRESETS[name] };
    this.save();
    this.requestUpdate();
  }

  private save(): void {
    applyAtlasPanelStyle(this.panelStyle);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.panelStyle));
    } catch {
      // The live appearance still works when storage is unavailable.
    }
  }

  private slider(
    key: keyof AtlasPanelStyle,
    label: string,
    min: number,
    max: number,
    suffix: string,
  ) {
    return html`
      <label class="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <span class="flex items-center justify-between gap-3 text-sm text-white/85">
          <span>${label}</span>
          <strong class="tabular-nums text-white">${this.panelStyle[key]}${suffix}</strong>
        </span>
        <input
          class="w-full accent-malibu-blue"
          type="range"
          min=${min}
          max=${max}
          step="1"
          .value=${String(this.panelStyle[key])}
          @input=${(event: Event) => this.update(key, event)}
        />
      </label>
    `;
  }

  render() {
    return html`
      <section class="atlas-panel-studio flex flex-col gap-3 py-3">
        <div>
          <div class="text-sm font-bold text-white">
            ${translateText("user_setting.panel_studio_title")}
          </div>
          <p class="mt-1 text-xs leading-relaxed text-white/50">
            ${translateText("user_setting.panel_studio_desc")}
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2">
          ${(["balanced", "glass", "compact"] as const).map((preset) => html`
            <button
              type="button"
              class="rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10"
              @click=${() => this.choosePreset(preset)}
            >${translateText(`user_setting.panel_preset_${preset}`)}</button>
          `)}
        </div>

        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          ${this.slider("fill", translateText("user_setting.panel_fill"), 45, 100, "%")}
          ${this.slider("blur", translateText("user_setting.panel_blur"), 0, 16, "px")}
          ${this.slider("radius", translateText("user_setting.panel_radius"), 0, 28, "px")}
          ${this.slider("tint", translateText("user_setting.panel_tint"), 0, 16, "%")}
        </div>
      </section>
    `;
  }
}
