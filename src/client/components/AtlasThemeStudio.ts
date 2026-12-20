import { html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import { applyAtlasTheme, ATLAS_THEME_PRESETS } from "../AtlasTheme";
import { UserSettings, type AtlasThemeId } from "../UserSettings";
import { translateText } from "../Utils";

type PresetId = Exclude<AtlasThemeId, "custom">;

const PRESET_ORDER: PresetId[] = [
  "abyss",
  "tidal",
  "solaris",
  "verdant",
  "emerald",
  "crimson",
  "amethyst",
];

@customElement("atlas-theme-studio")
export class AtlasThemeStudio extends LitElement {
  private readonly settings = new UserSettings();

  @state() private selectedTheme: AtlasThemeId = "abyss";
  @state() private accent = ATLAS_THEME_PRESETS.abyss.accent;
  @state() private surface = ATLAS_THEME_PRESETS.abyss.surface;

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.selectedTheme = this.settings.atlasTheme();
    this.accent = this.settings.atlasThemeAccent();
    this.surface = this.settings.atlasThemeSurface();
    this.applyAndSaveTheme(false);
  }

  private applyAndSaveTheme(save = true): void {
    if (save) {
      this.settings.setAtlasTheme(this.selectedTheme);
      this.settings.setAtlasThemeAccent(this.accent);
      this.settings.setAtlasThemeSurface(this.surface);
    }
    applyAtlasTheme(this.selectedTheme, this.accent, this.surface);
  }

  private choosePreset(theme: PresetId): void {
    const palette = ATLAS_THEME_PRESETS[theme];
    this.selectedTheme = theme;
    this.accent = palette.accent;
    this.surface = palette.surface;
    this.applyAndSaveTheme();
  }

  private updateColor(kind: "accent" | "surface", event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (!/^#[0-9a-f]{6}$/i.test(value)) return;
    if (kind === "accent") {
      this.accent = value.toUpperCase();
    } else {
      this.surface = value.toUpperCase();
    }
    this.selectedTheme = "custom";
    this.applyAndSaveTheme();
  }

  private resetToPreset(): void {
    const target: PresetId =
      this.selectedTheme === "custom" ? "abyss" : this.selectedTheme;
    this.choosePreset(target);
  }

  render() {
    return html`
      <section class="atlas-theme-studio flex flex-col gap-5">
        <header class="flex flex-col gap-1">
          <div class="text-xl font-bold text-white">
            ${translateText("user_setting.theme_studio_title")}
          </div>
          <p class="text-sm text-white/55 leading-relaxed">
            ${translateText("user_setting.theme_studio_desc")}
          </p>
        </header>

        <div class="flex flex-col gap-3">
          <div class="text-sm font-bold tracking-wide text-white/80">
            ${translateText("user_setting.theme_studio_presets")}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${PRESET_ORDER.map((theme) => {
              const palette = ATLAS_THEME_PRESETS[theme];
              const selected = this.selectedTheme === theme;
              return html`
                <button
                  type="button"
                  class="atlas-theme-preset rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? "border-white/45 bg-white/10"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                  }"
                  aria-pressed=${String(selected)}
                  @click=${() => this.choosePreset(theme)}
                >
                  <span class="flex items-center justify-between gap-3">
                    <span class="font-bold text-white">
                      ${translateText(`user_setting.theme_${theme}`)}
                    </span>
                    <span class="flex items-center gap-1.5" aria-hidden="true">
                      <span
                        class="w-4 h-4 rounded-full border border-white/20"
                        style=${`background:${palette.accent}`}
                      ></span>
                      <span
                        class="w-4 h-4 rounded-full border border-white/20"
                        style=${`background:${palette.surface}`}
                      ></span>
                    </span>
                  </span>
                  <span
                    class="block mt-1 text-xs text-white/55 leading-relaxed"
                  >
                    ${translateText(`user_setting.theme_${theme}_desc`)}
                  </span>
                  ${
                    selected
                      ? html`<span
                          class="block mt-2 text-[10px] uppercase tracking-[0.18em] text-white/65"
                          >${translateText("user_setting.theme_selected")}</span
                        >`
                      : ""
                  }
                </button>
              `;
            })}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label
            class="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"
          >
            <span class="min-w-0">
              <span class="block text-sm font-bold text-white">
                ${translateText("user_setting.theme_accent_label")}
              </span>
              <span class="block mt-1 text-xs text-white/50">
                ${translateText("user_setting.theme_accent_desc")}
              </span>
            </span>
            <input
              type="color"
              aria-label=${translateText("user_setting.theme_accent_label")}
              .value=${this.accent}
              @input=${(event: Event) => this.updateColor("accent", event)}
              class="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-white/20 bg-transparent"
            />
          </label>
          <label
            class="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"
          >
            <span class="min-w-0">
              <span class="block text-sm font-bold text-white">
                ${translateText("user_setting.theme_surface_label")}
              </span>
              <span class="block mt-1 text-xs text-white/50">
                ${translateText("user_setting.theme_surface_desc")}
              </span>
            </span>
            <input
              type="color"
              aria-label=${translateText("user_setting.theme_surface_label")}
              .value=${this.surface}
              @input=${(event: Event) => this.updateColor("surface", event)}
              class="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-white/20 bg-transparent"
            />
          </label>
        </div>

        <section
          class="atlas-theme-preview rounded-2xl border border-white/10 p-4 sm:p-5"
          style=${`--atlas-preview-accent:${this.accent};--atlas-preview-surface:${this.surface};`}
        >
          <div class="flex items-center justify-between gap-3 mb-4">
            <div class="text-sm font-bold text-white">
              ${translateText("user_setting.theme_preview_title")}
            </div>
            <span
              class="text-[10px] tracking-[0.16em] font-semibold"
              style=${`color:${this.accent}`}
            >
              ${translateText("user_setting.theme_preview_section")}
            </span>
          </div>
          <div
            class="rounded-xl p-4 sm:p-5"
            style=${`background:${this.surface};border:1px solid color-mix(in srgb,${this.accent} 28%,transparent)`}
          >
            <div class="flex items-center justify-between gap-3">
              <div>
                <div
                  class="text-xs font-black tracking-[0.22em]"
                  style=${`color:${this.accent}`}
                >
                  ATLAS REIGN
                </div>
                <div class="mt-1 text-white font-semibold">
                  ${translateText("user_setting.theme_preview_desc")}
                </div>
              </div>
              <div
                class="h-10 w-10 rounded-full border flex items-center justify-center"
                style=${`border-color:${this.accent};color:${this.accent}`}
              >
                <span class="text-lg">✦</span>
              </div>
            </div>
            <div class="mt-5">
              <div class="flex justify-between text-[11px] text-white/55 mb-2">
                <span
                  >${translateText("user_setting.theme_preview_progress")}</span
                >
                <span>68%</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  class="h-full rounded-full"
                  style=${`width:68%;background:${this.accent}`}
                ></div>
              </div>
            </div>
            <div
              class="mt-5 inline-flex rounded-lg px-4 py-2 text-xs font-bold tracking-wide"
              style=${`background:${this.accent};color:${this.surface}`}
            >
              ${translateText("user_setting.theme_preview_button")}
            </div>
          </div>
        </section>

        <div class="flex justify-end">
          <button
            type="button"
            class="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/75 hover:bg-white/10 transition-colors"
            @click=${this.resetToPreset}
          >
            ${translateText("user_setting.theme_reset")}
          </button>
        </div>
      </section>
    `;
  }
}
