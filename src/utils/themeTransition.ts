import { flushSync } from "react-dom";

export type ThemeRevealDirection = "light" | "dark";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Omit<Document, "startViewTransition"> & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

let activeTransitionToken = 0;

function getViewportSize() {
  const width = document.documentElement.clientWidth || window.innerWidth || 1;
  const height =
    document.documentElement.clientHeight || window.innerHeight || 1;
  return { width, height };
}

function getOriginCenter(
  originEl: HTMLElement | null | undefined,
  viewportWidth: number
) {
  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: Math.max(0, viewportWidth - 40),
    y: 30,
  };
}

function clearRevealState(root: HTMLElement) {
  delete root.dataset.themeReveal;
  root.style.removeProperty("--theme-reveal-x");
  root.style.removeProperty("--theme-reveal-y");
  root.style.removeProperty("--theme-reveal-r");
}

/**
 * Runs a theme change with a direction-aware circular View Transition anchored
 * at the trigger control's center:
 * - "light": illuminates outward from the button
 * - "dark": folds daylight back into the button to reveal night underneath
 *
 * Uses percentage coordinates/radius via CSS keyframes so the anchor stays
 * exact on high-DPI displays (including the very first transition after load).
 */
export function runThemeTransition(
  applyTheme: () => void,
  targetTheme: ThemeRevealDirection,
  originEl?: HTMLElement | null
) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    applyTheme();
    return;
  }

  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as DocumentWithViewTransition;
  const root = document.documentElement;

  if (reducedMotion || typeof doc.startViewTransition !== "function") {
    applyTheme();
    return;
  }

  const { width, height } = getViewportSize();
  const { x, y } = getOriginCenter(originEl, width);
  const endRadiusPx = Math.hypot(
    Math.max(x, width - x),
    Math.max(y, height - y)
  );
  // Per CSS Shapes spec, circle(r%) resolves against hypot(w, h) / sqrt(2).
  const referenceLength = Math.hypot(width, height) / Math.SQRT2 || 1;
  const xPct = (x / width) * 100;
  const yPct = (y / height) * 100;
  // Add a small margin so sub-pixel rounding never leaves a corner unclipped.
  const rPct = (endRadiusPx / referenceLength) * 100 + 1;

  const token = ++activeTransitionToken;
  // Ensure a lingering mode switch flag never attaches view-transition-name during theme reveal.
  delete root.dataset.modeSwitch;
  root.style.setProperty("--theme-reveal-x", `${xPct.toFixed(4)}%`);
  root.style.setProperty("--theme-reveal-y", `${yPct.toFixed(4)}%`);
  root.style.setProperty("--theme-reveal-r", `${rPct.toFixed(4)}%`);
  root.dataset.themeReveal = targetTheme;
  // Flush style/layout before snapshot capture to avoid first-transition races.
  void root.offsetWidth;

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(() => {
      // Flush synchronously so styled-components commits target colors before snapshot capture.
      flushSync(applyTheme);
    });
  } catch {
    if (activeTransitionToken === token) {
      clearRevealState(root);
    }
    applyTheme();
    return;
  }

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (activeTransitionToken === token) {
        clearRevealState(root);
      }
    });
}
