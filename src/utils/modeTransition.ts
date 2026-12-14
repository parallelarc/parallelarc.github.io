import { flushSync } from "react-dom";

export type ModeSwitchDirection = "to-terminal" | "to-browse";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Omit<Document, "startViewTransition"> & {
  startViewTransition?: (
    callback: () => void | Promise<void>
  ) => ViewTransitionLike;
};

let activeModeToken = 0;

/**
 * Waits for a `history.back()` popstate/hashchange update to commit to the DOM,
 * bounded by a short timeout so a View Transition can never hang.
 */
export function waitForHistoryCommit(triggerBack: () => void): Promise<void> {
  return new Promise<void>(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener("popstate", onNavigation);
      window.removeEventListener("hashchange", onNavigation);
      window.clearTimeout(timer);
      // Do not use requestAnimationFrame here: browsers pause rendering frames
      // while a View Transition callback promise is pending, which would deadlock.
      queueMicrotask(resolve);
    };
    const onNavigation = () => finish();
    const timer = window.setTimeout(finish, 180);

    window.addEventListener("popstate", onNavigation, { once: true });
    window.addEventListener("hashchange", onNavigation, { once: true });
    triggerBack();
  });
}

/**
 * Returns true when a mode switch will be handled by the browser's View
 * Transitions API (and reduced motion is not requested).
 */
export function supportsModeViewTransition(): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false;
  }
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as DocumentWithViewTransition;
  return !reducedMotion && typeof doc.startViewTransition === "function";
}

/**
 * Runs a Browse <-> Terminal mode switch with shared-element View Transitions
 * for header controls and a depth cross-dissolve for the stage, gracefully
 * falling back to an immediate switch when reduced motion is preferred or the
 * browser lacks View Transitions support.
 */
export function runModeTransition(
  applyModeChange: () => void | Promise<void>,
  direction: ModeSwitchDirection
): boolean {
  if (!supportsModeViewTransition()) {
    void applyModeChange();
    return false;
  }

  const doc = document as DocumentWithViewTransition;
  const startViewTransition = doc.startViewTransition?.bind(doc);
  if (!startViewTransition) {
    void applyModeChange();
    return false;
  }
  const root = document.documentElement;

  // Ensure a lingering theme reveal flag never collides with mode morph rules.
  delete root.dataset.themeReveal;

  const token = ++activeModeToken;
  root.dataset.modeSwitch = direction;
  void root.offsetWidth;

  let transition: ViewTransitionLike;
  try {
    transition = startViewTransition(async () => {
      let result: void | Promise<void> = undefined;
      flushSync(() => {
        result = applyModeChange();
      });
      await result;
    });
  } catch {
    if (activeModeToken === token) {
      delete root.dataset.modeSwitch;
    }
    void applyModeChange();
    return false;
  }

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (activeModeToken === token) {
        delete root.dataset.modeSwitch;
      }
    });

  return true;
}
