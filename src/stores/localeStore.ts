import { create } from "zustand";
import { getFromLS, setToLS } from "../utils/storage";

export type Locale = "en" | "zh-CN";

const LOCALE_STORAGE_KEY = "foxiv-locale";

function parseLocale(value: unknown): Locale | null {
  if (value === "en" || value === "zh-CN") return value;
  return null;
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "en";
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
      ? [navigator.language]
      : [];

  for (const tag of candidates) {
    if (typeof tag !== "string") continue;
    const normalized = tag.trim().toLowerCase();
    if (normalized.startsWith("zh")) return "zh-CN";
    if (normalized.startsWith("en")) return "en";
  }

  return "en";
}

export function resolveInitialLocale(): Locale {
  return parseLocale(getFromLS(LOCALE_STORAGE_KEY)) ?? detectBrowserLocale();
}

interface LocaleState {
  locale: Locale;
  switchCount: number;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: resolveInitialLocale(),
  switchCount: 0,

  setLocale: locale => {
    setToLS(LOCALE_STORAGE_KEY, locale);
    set(state => ({
      locale,
      switchCount:
        state.locale === locale ? state.switchCount : state.switchCount + 1,
    }));
  },

  toggleLocale: () => {
    const nextLocale: Locale = get().locale === "zh-CN" ? "en" : "zh-CN";
    setToLS(LOCALE_STORAGE_KEY, nextLocale);
    set(state => ({
      locale: nextLocale,
      switchCount: state.switchCount + 1,
    }));
  },
}));
