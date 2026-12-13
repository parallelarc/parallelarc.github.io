import { create } from "zustand";
import { DefaultTheme } from "styled-components";
import { getFromLS, setToLS } from "../utils/storage";

import themes from "../components/styles/themes";

type ThemeName = "dark" | "light";

interface ThemeState {
  theme: DefaultTheme;
  themeLoaded: boolean;
  initTheme: () => void;
  cycleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: themes.dark,
  themeLoaded: false,

  initTheme: () => {
    const localThemeName = getFromLS("tsn-theme");
    if (localThemeName === "light" || localThemeName === "dark") {
      set({ theme: themes[localThemeName] });
    } else if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: light)").matches
    ) {
      set({ theme: themes.light });
    }
    set({ themeLoaded: true });
  },

  cycleTheme: () => {
    const nextName: ThemeName = get().theme.name === "dark" ? "light" : "dark";
    setToLS("tsn-theme", nextName);
    set({ theme: themes[nextName] });
  },
}));
