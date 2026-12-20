import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";

/**
 * Atlas Reign's original command-briefing panel.
 * This is a visual introduction only; all playable actions remain in the
 * existing game-mode selector directly below it.
 */
@customElement("atlas-command-brief")
export class AtlasCommandBrief extends LitElement {
  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <section class="atlas-brief" aria-labelledby="atlas-brief-title">
        <div class="atlas-brief__grid" aria-hidden="true"></div>
        <div class="atlas-brief__orb" aria-hidden="true">
          <svg viewBox="0 0 420 300" role="presentation">
            <defs>
              <linearGradient id="atlas-ocean" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#1b5965" />
                <stop offset="1" stop-color="#0b2638" />
              </linearGradient>
              <radialGradient id="atlas-glow">
                <stop offset="0" stop-color="#57d8ce" stop-opacity=".24" />
                <stop offset="1" stop-color="#57d8ce" stop-opacity="0" />
              </radialGradient>
              <clipPath id="atlas-globe-clip">
                <circle cx="210" cy="150" r="112" />
              </clipPath>
            </defs>
            <circle cx="210" cy="150" r="145" fill="url(#atlas-glow)" />
            <circle
              cx="210"
              cy="150"
              r="112"
              fill="url(#atlas-ocean)"
              stroke="#58d8ce"
              stroke-opacity=".7"
              stroke-width="1.5"
            />
            <g
              clip-path="url(#atlas-globe-clip)"
              fill="none"
              stroke="#65d8d0"
              stroke-opacity=".28"
            >
              <ellipse cx="210" cy="150" rx="48" ry="112" />
              <ellipse cx="210" cy="150" rx="86" ry="112" />
              <path
                d="M96 150h228M108 104h204M108 196h204M130 67h160M130 233h160"
              />
              <path
                d="M98 150c38-28 77-42 112-42s74 14 112 42c-38 28-77 42-112 42s-74-14-112-42Z"
              />
            </g>
            <g
              clip-path="url(#atlas-globe-clip)"
              fill="#63cfc5"
              fill-opacity=".72"
              stroke="#9ce9df"
              stroke-opacity=".55"
              stroke-width="1"
            >
              <path
                d="m122 91 19-17 26 5 13 17-8 13 12 13-9 17-20 2-8 17-18-5-8-22-17-10 5-18Z"
              />
              <path d="m169 164 20 7 11 22-4 23-13 30-10-13 2-23-14-18Z" />
              <path
                d="m218 85 22-14 32 7 11 18 24 6 14 20-12 15-22-4-10 16-21-5-11-18-22-2-12-17Z"
              />
              <path d="m251 164 19-7 21 12 11 26-11 30-16 13-15-21-14-29Z" />
              <path d="m314 205 17-8 18 13-6 19-19 6-14-13Z" />
            </g>
            <circle
              cx="210"
              cy="150"
              r="119"
              fill="none"
              stroke="#f0c77c"
              stroke-opacity=".65"
              stroke-dasharray="2 8"
            />
            <path
              d="M210 16v18m0 232v18M76 150h18m232 0h18"
              stroke="#f0c77c"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path d="m210 4 5 12-5-3-5 3Z" fill="#f0c77c" />
            <circle cx="210" cy="150" r="4" fill="#f0c77c" />
          </svg>
          <span class="atlas-brief__orbit atlas-brief__orbit--one"></span>
          <span class="atlas-brief__orbit atlas-brief__orbit--two"></span>
        </div>

        <div class="atlas-brief__content">
          <div class="atlas-brief__eyebrow">
            <span class="atlas-brief__status-dot"></span>
            <span data-i18n="atlas_command.status"
              >GLOBAL STRATEGY NETWORK</span
            >
          </div>
          <h1 id="atlas-brief-title" class="atlas-brief__title">
            <span data-i18n="atlas_command.title"
              >THE WORLD IS YOURS TO SHAPE</span
            >
          </h1>
          <p class="atlas-brief__subtitle" data-i18n="atlas_command.subtitle">
            Build your nation. Forge alliances. Rewrite the map.
          </p>
          <div class="atlas-brief__divider"></div>
          <div class="atlas-brief__signals">
            <div class="atlas-brief__signal">
              <span class="atlas-brief__signal-index">01</span>
              <span data-i18n="atlas_command.signal_one">EXPAND</span>
            </div>
            <div class="atlas-brief__signal">
              <span class="atlas-brief__signal-index">02</span>
              <span data-i18n="atlas_command.signal_two">DEVELOP</span>
            </div>
            <div class="atlas-brief__signal">
              <span class="atlas-brief__signal-index">03</span>
              <span data-i18n="atlas_command.signal_three">DOMINATE</span>
            </div>
          </div>
        </div>
        <div class="atlas-brief__coordinates" aria-hidden="true">
          <span>AR / 001</span>
          <span>WORLD COMMAND</span>
        </div>
      </section>
    `;
  }
}
