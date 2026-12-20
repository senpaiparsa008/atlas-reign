import { assetUrl } from "@openfront/shared/AssetUrls";
import { LitElement, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { desktopSteamLocale } from "./DesktopShell";
// The type-only use below is erased at runtime; keep this to register the modal.
// oxlint-disable-next-line import/no-duplicates -- Required custom-element registration.
import "./LanguageModal";
import { LanguageModal } from "./LanguageModal";
import { isRTL } from "./Translate";
import { on, whileConnected } from "./Lifecycle";

import en from "../../resources/lang/en.json";
import metadata from "../../resources/lang/metadata.json";

type LanguageMetadata = {
  code: string;
  native: string;
  en: string;
  svg: string;
};

@customElement("lang-selector")
export class LangSelector extends LitElement {
  @state() public translations: Record<string, string> | undefined;
  @state() public defaultTranslations: Record<string, string> | undefined;
  @state() public currentLang: string = "en";
  @state() private languageList: any[] = [];
  @state() isVisible = true;

  private languageMetadata: LanguageMetadata[] = metadata;
  private languageCache = new Map<string, Record<string, string>>();
  private langRequestVersion = 0;

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    whileConnected(this, () =>
      on(window, "language-selected", this.handleLanguageSelected),
    );
  }

  connectedCallback() {
    super.connectedCallback();
    void this.initializeLanguage();
  }

  private handleLanguageSelected = (e: CustomEvent) => {
    if (e.detail && e.detail.lang) {
      void this.changeLanguage(e.detail.lang);
    }
  };

  private getClosestSupportedLang(lang: string): string {
    if (!lang) return "en";
    const supported = new Set(this.languageMetadata.map((entry) => entry.code));
    if (supported.has(lang)) return lang;

    const base = lang.slice(0, 2);
    if (supported.has(base)) return base;
    const candidates = Array.from(supported).filter((key) =>
      key.startsWith(base),
    );
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.length - a.length); // More specific first
      return candidates[0];
    }

    return "en";
  }

  /**
   * Choose Persian when the operating system or Steam is set to Persian;
   * otherwise use English. A saved in-game choice takes precedence.
   */
  private defaultLocale(): string {
    const osLocale = navigator.language;
    const steamLocale = desktopSteamLocale();
    if (steamLocale === null) return osLocale;
    return this.getClosestSupportedLang(steamLocale) === "en"
      ? osLocale
      : steamLocale;
  }

  private async initializeLanguage() {
    // A saved choice is the last word on every platform. Everything else is
    // just how the DEFAULT is picked -- see defaultLocale, and note it is
    // consulted afresh each launch rather than persisted, so a player who
    // changes their Steam language sees the game follow.
    const requestVersion = ++this.langRequestVersion;
    const browserLocale = this.defaultLocale();
    const savedLang = localStorage.getItem("lang");
    const userLang = this.getClosestSupportedLang(savedLang ?? browserLocale);

    // Populate the bundled English fallback synchronously so components
    // rendering before a non-English locale finishes fetching never flash raw keys.
    // Keep currentLang at "en" until translations arrive so listeners like
    // UsernameInput re-validate once the target locale is actually loaded.
    const bundledEn = this.languageCache.get("en") ?? flattenTranslations(en);
    this.languageCache.set("en", bundledEn);
    this.defaultTranslations = bundledEn;

    const translations =
      userLang === "en" ? bundledEn : await this.loadLanguage(userLang);

    await this.loadLanguageList();
    if (requestVersion !== this.langRequestVersion) return;

    this.translations = translations;
    this.currentLang = userLang;
    this.applyTranslation();
  }

  private async loadLanguage(lang: string): Promise<Record<string, string>> {
    if (!lang) return {};
    const cached = this.languageCache.get(lang);
    if (cached) return cached;

    if (lang === "en") {
      const flat = flattenTranslations(en);
      this.languageCache.set(lang, flat);
      return flat;
    }

    try {
      const response = await fetch(
        assetUrl(`lang/${encodeURIComponent(lang)}.json`),
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch language ${lang}: ${response.status}`);
      }
      const language = (await response.json()) as Record<string, any>;
      const flat = flattenTranslations(language);
      this.languageCache.set(lang, flat);
      return flat;
    } catch (err) {
      console.warn(`Failed to load language ${lang}:`, err);
      return {};
    }
  }

  private async loadLanguageList() {
    // Metadata contains exactly the languages Atlas Reign ships.
    this.languageList = this.languageMetadata.map((language) => ({
      code: language.code,
      native: language.native,
      en: language.en,
      svg: language.svg,
    }));
  }

  private async changeLanguage(lang: string) {
    const supportedLang = this.getClosestSupportedLang(lang);
    const requestVersion = ++this.langRequestVersion;
    localStorage.setItem("lang", supportedLang);
    const translations = await this.loadLanguage(supportedLang);
    if (requestVersion !== this.langRequestVersion) return;
    this.translations = translations;
    this.currentLang = supportedLang;
    this.applyTranslation();
  }

  private applyTranslation() {
    // Keep document-level language and direction in sync so every page element,
    // including native controls and custom elements, inherits the active locale.
    document.documentElement.lang = this.currentLang;
    document.documentElement.dir = isRTL(this.currentLang) ? "rtl" : "ltr";

    const components = [
      "banned-modal",
      "warning-modal",
      "single-player-modal",
      "host-lobby-modal",
      "map-picker",
      "join-lobby-modal",
      "emoji-table",
      "player-stats",
      "team-stats",
      "leaderboard-player-list",
      "leaderboard-clan-table",
      "build-menu",
      "win-modal",
      "game-starting-modal",
      "top-bar",
      "player-panel",
      "replay-panel",
      "help-modal",
      "settings-modal",
      "username-input",
      "game-mode-selector",
      "graphics-preset-selector",
      "user-setting",
      "o-modal",
      "o-button",
      "inventory-boosters",
      "home-xp-booster",
      "inventory-modal",
      "store-modal",
      "sale-banner",
      "steam-awards-banner",
      "sale-countdown",
      "cosmetic-card",
      "cosmetic-info",
      "cosmetic-preview",
      "difficulty-info",
      "map-details",
      "atlas-map",
      "inventory-item-tile",
      "purchase-button",
      "currency-display",
      "custom-currency-card",
      "fluent-slider",
      "nav-account-menu",
      "level-badge",
      "game-xp-panel",
      "past-game-xp-card",
      "news-modal",
      "account-modal",
      "game-stats-modal",
      "player-profile-modal",
      "game-info-view",
      "ranking-controls",
      "leaderboard-modal",
      "effects-grid",
      "token-login",
      "tribes-panel",
      "steam-wishlist",
      "steam-wishlist-button",
      "streaming-now",
      "tutorial-panel",
      // Re-sends its strings to the clan map frame.
      "clan-map-view",
    ];

    document.title = this.translateText("main.title") ?? document.title;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (key === null) return;
      const text = this.translateText(key);
      if (text === null) {
        console.warn(`Translation key not found: ${key}`);
        return;
      }
      element.textContent = text;
    });

    const applyAttributeTranslation = (
      dataAttr: string,
      targetAttr: string,
    ): void => {
      document.querySelectorAll(`[${dataAttr}]`).forEach((element) => {
        const key = element.getAttribute(dataAttr);
        if (key === null) return;
        const text = this.translateText(key);
        if (text === null) {
          console.warn(`Translation key not found: ${key}`);
          return;
        }
        element.setAttribute(targetAttr, text);
      });
    };

    applyAttributeTranslation("data-i18n-title", "title");
    applyAttributeTranslation("data-i18n-alt", "alt");
    applyAttributeTranslation("data-i18n-aria-label", "aria-label");
    applyAttributeTranslation("data-i18n-placeholder", "placeholder");

    components.forEach((tag) => {
      document.querySelectorAll(tag).forEach((el) => {
        if (typeof (el as any).requestUpdate === "function") {
          (el as any).requestUpdate();
        }
      });
    });
  }

  public translateText(
    key: string,
    params: Record<string, string | number> = {},
  ): string {
    let text: string | undefined;
    if (this.translations && key in this.translations) {
      text = this.translations[key];
    } else if (this.defaultTranslations && key in this.defaultTranslations) {
      text = this.defaultTranslations[key];
    } else {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }

    for (const param in params) {
      const value = params[param];
      text = text.replace(`{${param}}`, String(value));
    }

    return text;
  }

  private async openModal() {
    await this.loadLanguageList();

    const languageModal = document.getElementById(
      "page-language",
    ) as LanguageModal;

    if (languageModal) {
      languageModal.languageList = [...this.languageList];
      languageModal.currentLang = this.currentLang;
      // Use the navigation system
      window.showPage?.("page-language");
    }
  }

  public close() {
    this.isVisible = false;
    this.requestUpdate();
  }

  render() {
    if (!this.isVisible) {
      return html``;
    }
    const currentLang = this.languageList.find(
      (language) => language.code === this.currentLang,
    ) ?? {
      native: "English",
      en: "English",
      svg: "uk_us_flag",
    };

    return html`
      <button
        id="lang-selector"
        title="Change Language"
        @click=${this.openModal}
        class="border-none bg-none cursor-pointer p-0 flex items-center justify-center transition-transform duration-200 hover:scale-[1.1] active:scale-[0.9] opacity-60 hover:opacity-100 w-[40px] h-[40px] lg:w-[56px] lg:h-[56px]"
      >
        <img
          id="lang-flag"
          class="object-contain pointer-events-none transition-all w-[40px] h-[40px] lg:w-[48px] lg:h-[48px]"
          src=${assetUrl(`flags/${currentLang.svg}.svg`)}
          alt="flag"
          draggable="false"
        />
      </button>
    `;
  }
}

function flattenTranslations(
  obj: Record<string, any>,
  parentKey = "",
  result: Record<string, string> = {},
): Record<string, string> {
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    const fullKey = parentKey ? `${parentKey}.${key}` : key;
    if (typeof value === "string") {
      result[fullKey] = value;
    } else if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    ) {
      flattenTranslations(value, fullKey, result);
    } else {
      console.warn("Unknown type", typeof value, value);
    }
  }
  return result;
}
