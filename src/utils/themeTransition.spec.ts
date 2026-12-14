import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runThemeTransition } from "./themeTransition";

type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
  reject: (reason?: unknown) => void;
};

function createDeferred(): Deferred {
  let resolve!: () => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

type MockDoc = Omit<Document, "startViewTransition"> & {
  startViewTransition?: (cb: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

describe("runThemeTransition", () => {
  const originalMatchMedia = window.matchMedia;
  const originalStartViewTransition = (document as MockDoc).startViewTransition;

  beforeEach(() => {
    delete document.documentElement.dataset.themeReveal;
    document.documentElement.style.removeProperty("--theme-reveal-x");
    document.documentElement.style.removeProperty("--theme-reveal-y");
    document.documentElement.style.removeProperty("--theme-reveal-r");
    Object.defineProperty(document.documentElement, "clientWidth", {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      value: 800,
      configurable: true,
    });
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
  });

  afterEach(() => {
    delete document.documentElement.dataset.themeReveal;
    document.documentElement.style.removeProperty("--theme-reveal-x");
    document.documentElement.style.removeProperty("--theme-reveal-y");
    document.documentElement.style.removeProperty("--theme-reveal-r");
    window.matchMedia = originalMatchMedia;
    if (originalStartViewTransition) {
      (document as MockDoc).startViewTransition = originalStartViewTransition;
    } else {
      delete (document as MockDoc).startViewTransition;
    }
    vi.restoreAllMocks();
  });

  it("falls back immediately when View Transitions API is unavailable", () => {
    delete (document as MockDoc).startViewTransition;
    const applyTheme = vi.fn();

    runThemeTransition(applyTheme, "light");

    expect(applyTheme).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.themeReveal).toBeUndefined();
  });

  it("skips animation when prefers-reduced-motion is enabled", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const startViewTransition = vi.fn();
    (document as MockDoc).startViewTransition = startViewTransition;
    const applyTheme = vi.fn();

    runThemeTransition(applyTheme, "light");

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(applyTheme).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.themeReveal).toBeUndefined();
  });

  it("sets percentage reveal coordinates and direction before starting transition and cleans up on finish", async () => {
    const ready = createDeferred();
    const finished = createDeferred();
    const root = document.documentElement;
    let capturedDuringCallback = {
      direction: "",
      x: "",
      y: "",
      r: "",
    };

    const startViewTransition = vi.fn((cb: () => void) => {
      capturedDuringCallback = {
        direction: root.dataset.themeReveal ?? "",
        x: root.style.getPropertyValue("--theme-reveal-x"),
        y: root.style.getPropertyValue("--theme-reveal-y"),
        r: root.style.getPropertyValue("--theme-reveal-r"),
      };
      cb();
      return { ready: ready.promise, finished: finished.promise };
    });
    (document as MockDoc).startViewTransition = startViewTransition;

    const button = document.createElement("button");
    button.getBoundingClientRect = () =>
      ({
        left: 880,
        top: 12,
        width: 40,
        height: 36,
        right: 920,
        bottom: 48,
        x: 880,
        y: 12,
        toJSON: () => ({}),
      } as DOMRect);

    const applyTheme = vi.fn();
    runThemeTransition(applyTheme, "light", button);

    expect(applyTheme).toHaveBeenCalledTimes(1);
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(capturedDuringCallback.direction).toBe("light");
    expect(capturedDuringCallback.x).toBe("90.0000%");
    expect(capturedDuringCallback.y).toBe("3.7500%");

    const expectedRadiusPx = Math.hypot(900, 770);
    const refLength = Math.hypot(1000, 800) / Math.SQRT2;
    const expectedRPct = `${((expectedRadiusPx / refLength) * 100 + 1).toFixed(
      4
    )}%`;
    expect(capturedDuringCallback.r).toBe(expectedRPct);

    finished.resolve();
    await finished.promise;
    await Promise.resolve();
    expect(root.dataset.themeReveal).toBeUndefined();
    expect(root.style.getPropertyValue("--theme-reveal-x")).toBe("");
    expect(root.style.getPropertyValue("--theme-reveal-y")).toBe("");
    expect(root.style.getPropertyValue("--theme-reveal-r")).toBe("");
  });

  it("keeps latest reveal direction active until the latest overlapping transition finishes", async () => {
    const firstReady = createDeferred();
    const firstFinished = createDeferred();
    const secondReady = createDeferred();
    const secondFinished = createDeferred();
    const queue = [
      { ready: firstReady.promise, finished: firstFinished.promise },
      { ready: secondReady.promise, finished: secondFinished.promise },
    ];

    (document as MockDoc).startViewTransition = vi.fn((cb: () => void) => {
      cb();
      const next = queue.shift();
      if (!next) throw new Error("Unexpected call");
      return next;
    });

    const applyTheme = vi.fn();
    runThemeTransition(applyTheme, "light");
    runThemeTransition(applyTheme, "dark");

    firstFinished.resolve();
    await firstFinished.promise;
    await Promise.resolve();

    // First transition is stale: must not clear state for the active second transition.
    expect(document.documentElement.dataset.themeReveal).toBe("dark");

    secondFinished.resolve();
    await secondFinished.promise;
    await Promise.resolve();
    expect(document.documentElement.dataset.themeReveal).toBeUndefined();
  });

  it("still applies the theme and cleans up if startViewTransition throws", () => {
    (document as MockDoc).startViewTransition = vi.fn(() => {
      throw new Error("Transition failed");
    });

    const applyTheme = vi.fn();
    runThemeTransition(applyTheme, "dark");

    expect(applyTheme).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.themeReveal).toBeUndefined();
    expect(
      document.documentElement.style.getPropertyValue("--theme-reveal-x")
    ).toBe("");
  });
});
