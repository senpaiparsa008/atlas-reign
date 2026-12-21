import { afterEach, describe, expect, it, vi } from "vitest";
import "../../src/client/Store";
import { fetchCosmetics } from "../../src/client/Cosmetics";
import type { StoreModal } from "../../src/client/Store";

vi.mock("../../src/client/Cosmetics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/client/Cosmetics")>()),
  fetchCosmetics: vi.fn(async () => null),
}));

vi.mock("../../src/client/Utils", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../src/client/Utils")>();
  return { ...actual, translateText: vi.fn((key: string) => key) };
});

type StoreModalInternals = {
  modalConfig(): {
    hideHeader?: boolean;
    hideTabs?: boolean;
    hideCloseButton?: boolean;
    showScrollToTop?: boolean;
    tabs?: { key: string }[];
  };
};

const internals = (modal: StoreModal) =>
  modal as unknown as StoreModalInternals;

describe("StoreModal coming soon surface", () => {
  let store: StoreModal | undefined;

  afterEach(() => {
    store?.remove();
    store = undefined;
    vi.unstubAllEnvs();
  });

  it("shows only the Coming Soon message without the legacy store chrome", async () => {
    vi.stubEnv("MODE", "production");
    store = document.createElement("store-modal") as StoreModal;
    store.inline = true;
    document.body.appendChild(store);
    await store.updateComplete;

    store.open();
    await store.updateComplete;

    const config = internals(store).modalConfig();
    const shell = store.querySelector("o-modal") as
      | (HTMLElement & { tabs?: unknown[] })
      | null;

    expect(shell).toBeTruthy();
    expect(store.textContent).toContain("store.coming_soon");
    expect(config).toMatchObject({
      hideHeader: true,
      hideTabs: true,
      hideCloseButton: true,
      showScrollToTop: false,
    });
    expect(config.tabs ?? []).toEqual([]);
    expect(shell?.tabs).toEqual([]);
    expect(store.querySelector("cosmetic-card")).toBeNull();
    expect(fetchCosmetics).not.toHaveBeenCalled();
  });
});
