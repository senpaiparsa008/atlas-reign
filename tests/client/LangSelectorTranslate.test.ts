import { afterEach, describe, expect, it, vi } from "vitest";
import en from "../../resources/lang/en.json";
import fa from "../../resources/lang/fa.json";
import { LangSelector } from "../../src/client/LangSelector";

// applyTranslation/changeLanguage are private; drive them through a cast, the
// same way GameInfoView.test.ts does. Constructing without attaching skips
// connectedCallback's full language bootstrap.
function makeSelector(translations: Record<string, string>): LangSelector {
  const selector = new LangSelector();
  selector.translations = translations;
  selector.defaultTranslations = translations;
  return selector;
}

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.dir = "ltr";
  document.documentElement.lang = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function flattenLocale(
  obj: Record<string, unknown>,
  prefix = "",
  result: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      result[fullKey] = value;
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      flattenLocale(value as Record<string, unknown>, fullKey, result);
    }
  }
  return result;
}

describe("Persian locale coverage", () => {
  const english = flattenLocale(en);
  const persian = flattenLocale(fa);

  it("provides a Persian entry for every English translation key", () => {
    expect(Object.keys(english).filter((key) => !(key in persian))).toEqual([]);
  });

  it("preserves every named interpolation and ICU variable", () => {
    for (const [key, englishText] of Object.entries(english)) {
      const persianText = persian[key];
      if (persianText === undefined) continue;
      const variables = (text: string) => {
        const names: string[] = [];
        for (let index = 0; index < text.length; index++) {
          if (text[index] !== "{") continue;

          const match = /^\{\s*([a-zA-Z_][\w]*)/.exec(text.slice(index));
          if (!match) continue;
          names.push(match[1]);

          // Treat an ICU expression as one interpolation. Its plural/select
          // branch labels and literal text are not additional variables.
          let depth = 1;
          let cursor = index + 1;
          while (cursor < text.length && depth > 0) {
            if (text[cursor] === "{") depth++;
            if (text[cursor] === "}") depth--;
            cursor++;
          }
          index = cursor - 1;
        }
        return names.sort();
      };

      expect(variables(persianText), key).toEqual(variables(englishText));
    }
  });
});

describe("LangSelector applyTranslation", () => {
  it("sets the document language and direction for Persian", () => {
    const selector = makeSelector({ "main.title": "اطلس ریجن" });
    selector.currentLang = "fa";

    (selector as unknown as { applyTranslation(): void }).applyTranslation();

    expect(document.documentElement.lang).toBe("fa");
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("restores left-to-right direction when English is selected", () => {
    document.documentElement.dir = "rtl";
    const selector = makeSelector({ "main.title": "Atlas Reign" });
    selector.currentLang = "en";

    (selector as unknown as { applyTranslation(): void }).applyTranslation();

    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("writes resolved data-i18n keys and skips unresolvable ones", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = `
      <span data-i18n="test.hello"></span>
      <span data-i18n="test.bogus">untouched</span>
    `;
    const selector = makeSelector({
      "main.title": "Atlas Reign",
      "test.hello": "Hello",
      // Malformed map value: translateText hands it back as null, which the
      // loop must skip with a warning instead of blanking the node.
      "test.bogus": null as unknown as string,
    });

    (selector as unknown as { applyTranslation(): void }).applyTranslation();

    expect(
      document.querySelector('[data-i18n="test.hello"]')!.textContent,
    ).toBe("Hello");
    expect(
      document.querySelector('[data-i18n="test.bogus"]')!.textContent,
    ).toBe("untouched");
    expect(warn).toHaveBeenCalledWith("Translation key not found: test.bogus");
    expect(document.title).toBe("Atlas Reign");
  });

  it("re-renders the homepage booster cards", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const card = document.createElement("home-xp-booster");
    const requestUpdate = vi.fn();
    Object.assign(card, { requestUpdate });
    document.body.appendChild(card);
    const selector = makeSelector({ "main.title": "Atlas Reign" });

    (selector as unknown as { applyTranslation(): void }).applyTranslation();

    expect(requestUpdate).toHaveBeenCalled();
  });
});

describe("LangSelector translateText", () => {
  it("warns and returns the key itself when it is not found", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const selector = makeSelector({});

    expect(selector.translateText("missing.key")).toBe("missing.key");
    expect(warn).toHaveBeenCalledWith("Translation key not found: missing.key");
  });

  it("substitutes {placeholders} from params", () => {
    const selector = makeSelector({
      "test.greeting": "Hello {name}, {count} new messages",
    });

    expect(
      selector.translateText("test.greeting", { name: "Sam", count: 3 }),
    ).toBe("Hello Sam, 3 new messages");
  });
});

describe("LangSelector language loading", () => {
  it("flattens fetched translations, warning on non-string non-object values", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          main: { title: "عنوان" },
          bogus: [1, 2],
        }),
      })),
    );
    const selector = makeSelector({});

    await (
      selector as unknown as { changeLanguage(lang: string): Promise<void> }
    ).changeLanguage("fa");

    expect(selector.currentLang).toBe("fa");
    expect(selector.translations).toEqual({ "main.title": "عنوان" });
    // The array value is dropped, not flattened.
    expect(warn).toHaveBeenCalledWith("Unknown type", "object", [1, 2]);
  });

  it("populates defaultTranslations synchronously before async locale fetch resolves", async () => {
    let resolveFetch!: (value: unknown) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    localStorage.setItem("lang", "fa");
    const selector = new LangSelector();
    const initPromise = (
      selector as unknown as { initializeLanguage(): Promise<void> }
    ).initializeLanguage();

    // Before the network fetch for fa.json resolves, English fallback is already live
    // and currentLang remains "en" until the target locale finishes loading.
    expect(selector.currentLang).toBe("en");
    expect(
      selector.translateText("store.sale_percent_off", { percent: 25 }),
    ).toBe("-25%");

    resolveFetch({
      ok: true,
      json: async () => ({ store: { sale_percent_off: "-{percent}% FA" } }),
    });
    await initPromise;
    localStorage.removeItem("lang");

    expect(selector.currentLang).toBe("fa");
    expect(
      selector.translateText("store.sale_percent_off", { percent: 25 }),
    ).toBe("-25% FA");
  });

  it("ignores stale initializeLanguage results if changeLanguage runs first", async () => {
    let resolveInitFetch!: (value: unknown) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (url.includes("fa.json")) {
          return new Promise((resolve) => {
            resolveInitFetch = resolve;
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ store: { sale_percent_off: "-{percent}% EN" } }),
        });
      }),
    );
    localStorage.setItem("lang", "fa");
    const selector = new LangSelector();
    const initPromise = (
      selector as unknown as { initializeLanguage(): Promise<void> }
    ).initializeLanguage();

    await (
      selector as unknown as { changeLanguage(lang: string): Promise<void> }
    ).changeLanguage("en");

    resolveInitFetch({
      ok: true,
      json: async () => ({ store: { sale_percent_off: "-{percent}% FA" } }),
    });
    await initPromise;
    localStorage.removeItem("lang");

    expect(selector.currentLang).toBe("en");
    expect(
      selector.translateText("store.sale_percent_off", { percent: 25 }),
    ).toBe("-25%");
  });
});
