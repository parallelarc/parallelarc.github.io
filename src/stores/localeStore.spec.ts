import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  detectBrowserLocale,
  resolveInitialLocale,
  useLocaleStore,
} from "./localeStore";

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: key => (data.has(key) ? data.get(key) ?? null : null),
    key: index => Array.from(data.keys())[index] ?? null,
    removeItem: key => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

function stubNavigatorLanguages(languages: readonly string[], language = "") {
  vi.stubGlobal("navigator", {
    ...window.navigator,
    languages,
    language: language || languages[0] || "",
  });
}

describe("localeStore", () => {
  let memoryStorage: Storage;

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
    vi.spyOn(window, "localStorage", "get").mockReturnValue(memoryStorage);
    useLocaleStore.setState({ locale: "en" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [["zh-CN", "en-US"], "zh-CN"],
    [["zh-TW"], "zh-CN"],
    [["ja-JP", "zh-HK"], "zh-CN"],
    [["en-US", "zh-CN"], "en"],
    [["fr-FR"], "en"],
  ] as const)("detects %j as %s", (languages, expected) => {
    stubNavigatorLanguages(languages);
    expect(detectBrowserLocale()).toBe(expected);
  });

  it("prefers persisted localStorage choice over browser language", () => {
    stubNavigatorLanguages(["zh-CN"]);
    memoryStorage.setItem("foxiv-locale", "en");
    expect(resolveInitialLocale()).toBe("en");

    stubNavigatorLanguages(["en-US"]);
    memoryStorage.setItem("foxiv-locale", "zh-CN");
    expect(resolveInitialLocale()).toBe("zh-CN");
  });

  it("toggles and persists locale changes", () => {
    useLocaleStore.getState().setLocale("en");
    expect(useLocaleStore.getState().locale).toBe("en");
    expect(memoryStorage.getItem("foxiv-locale")).toBe("en");

    useLocaleStore.getState().toggleLocale();
    expect(useLocaleStore.getState().locale).toBe("zh-CN");
    expect(memoryStorage.getItem("foxiv-locale")).toBe("zh-CN");

    useLocaleStore.getState().toggleLocale();
    expect(useLocaleStore.getState().locale).toBe("en");
    expect(memoryStorage.getItem("foxiv-locale")).toBe("en");
  });
});
