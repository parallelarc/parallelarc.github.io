import { DefaultTheme } from "styled-components";

export type Themes = {
  [key: string]: DefaultTheme;
};

const theme: Themes = {
  dark: {
    id: "T_001",
    name: "dark",
    colors: {
      body: "#1D2A35",
      bg: "#1D2A35",
      scrollHandle: "#19252E",
      scrollHandleHover: "#162028",
      primary: "#05CE91",
      secondary: "#FF9D00",
      accent: "#B794F6",
      text: {
        100: "#cbd5e1",
        200: "#B2BDCC",
        300: "#64748b",
        400: "rgba(255, 255, 255, 0.35)",
      },
    },
  },
  light: {
    id: "T_002",
    name: "light",
    colors: {
      body: "#EFF3F3",
      bg: "#EFF3F3",
      scrollHandle: "#C1C1C1",
      scrollHandleHover: "#AAAAAA",
      primary: "#027474",
      secondary: "#B45309",
      accent: "#B794F6",
      text: {
        100: "#334155",
        200: "#475569",
        300: "#64748b",
        400: "rgba(0, 0, 0, 0.35)",
      },
    },
  },
};

export default theme;
