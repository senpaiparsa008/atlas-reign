import { html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import { UserSettings } from "../UserSettings";
import type { GraphicsOverrides } from "../render/gl/GraphicsOverrides";

const BACKUP_KEY = "atlas.graphics.fpsBoostBackup";

/** Reversible performance preset for expensive decorative graphics. */
@customElement("graphics-performance-mode")
export class GraphicsPerformanceMode extends LitElement {
  private readonly settings = new UserSettings();

  @state() private enabled = false;

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.enabled = this.readBackup() !== null;
  }

  private readBackup(): GraphicsOverrides | null {
    try {
      const value = localStorage.getItem(BACKUP_KEY);
      return value ? (JSON.parse(value) as GraphicsOverrides) : null;
    } catch {
      return null;
    }
  }

  private enable() {
    const previous = this.settings.graphicsOverrides();
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(previous));
    } catch {
      return;
    }

    this.settings.setGraphicsOverrides({
      ...previous,
      passEnabled: { ...previous.passEnabled, fx: false, fallout: false },
      smallPlayerGlow: { ...previous.smallPlayerGlow, strength: 0 },
      cosmetics: {
        ...previous.cosmetics,
        transportShipTrail: false,
        nukeTrail: false,
        nukeExplosion: false,
      },
    });
    this.enabled = true;
  }

  private disable() {
    const previous = this.readBackup();
    if (previous === null) {
      this.enabled = false;
      return;
    }

    // Restore the exact previous graphics profile; FPS Boost is a temporary
    // profile, not a destructive change to the player's saved preferences.
    this.settings.setGraphicsOverrides(previous);
    try {
      localStorage.removeItem(BACKUP_KEY);
    } catch {
      // The graphics settings are restored even if cleanup is unavailable.
    }
    this.enabled = false;
  }

  private toggle() {
    if (this.enabled) this.disable();
    else this.enable();
  }

  render() {
    return html`
      <section class="rounded-xl border border-cyan-300/25 bg-cyan-300/[0.06] p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="font-semibold text-white">افزایش FPS · FPS Boost</div>
            <p class="mt-1 text-xs leading-relaxed text-white/60">
              افکت‌های ویژه، پس‌زمینه انفجار هسته‌ای، نور بازیکنان کوچک و ردّ تزئینی وسایل را موقتاً غیرفعال می‌کند.
              با خاموش‌کردن این حالت، تنظیمات قبلی بازمی‌گردند.
            </p>
          </div>
          <button
            type="button"
            id="atlas-fps-boost-toggle"
            aria-pressed=${this.enabled}
            class="rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${this.enabled
              ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-200"
              : "border-cyan-300/40 bg-cyan-300/10 text-cyan-100 hover:bg-cyan-300/20"}"
            @click=${this.toggle}
          >
            ${this.enabled ? "روشن · فعال" : "خاموش · فعال‌سازی"}
          </button>
        </div>
      </section>
    `;
  }
}
