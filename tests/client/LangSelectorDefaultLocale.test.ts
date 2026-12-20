import { afterEach, describe, expect, it, vi } from "vitest";
import { LangSelector } from "../../src/client/LangSelector";

function resolvedLanguage(locale: string): string {
  const selector = new LangSelector();
  return (
    selector as unknown as { getClosestSupportedLang(lang: string): string }
  ).getClosestSupportedLang(locale);
}

function withShellLocale(locale: string | null): void {
  window.openfrontDesktop =
    locale === null ? undefined : { steamLocale: locale };
}

function withOsLocale(locale: string): void {
  vi.spyOn(navigator, "language", "get").mockReturnValue(locale);
}

afterEach(() => {
  window.openfrontDesktop = undefined;
  vi.restoreAllMocks();
});

describe("Atlas Reign supported languages", () => {
  it("supports only English and Persian", () => {
    expect(resolvedLanguage("en-US")).toBe("en");
    expect(resolvedLanguage("fa-IR")).toBe("fa");
    for (const locale of ["de-DE", "fr-FR", "nl-NL", "ru-RU", "ar-SA"]) {
      expect(resolvedLanguage(locale)).toBe("en");
    }
  });

  it("prefers Persian when Steam is set to Persian", () => {
    withShellLocale("fa");
    withOsLocale("en-GB");
    const selector = new LangSelector();
    const priv = selector as unknown as { defaultLocale(): string };
    expect(resolvedLanguage(priv.defaultLocale())).toBe("fa");
  });

  it("uses the operating-system language when Steam reports no locale", () => {
    withShellLocale(null);
    withOsLocale("fa-IR");
    const selector = new LangSelector();
    const priv = selector as unknown as { defaultLocale(): string };
    expect(resolvedLanguage(priv.defaultLocale())).toBe("fa");
  });

  it("falls back to English for a legacy saved language that is no longer shipped", () => {
    expect(resolvedLanguage("fr")).toBe("en");
    expect(resolvedLanguage("debug")).toBe("en");
  });
});
