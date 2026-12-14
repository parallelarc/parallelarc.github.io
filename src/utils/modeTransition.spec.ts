import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runModeTransition, waitForHistoryCommit } from "./modeTransition";

type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
};

function createDeferred(): Deferred {
  let resolve!: () => void;
  const promise = new Promise<void>(res => {
    resolve = res;
  });
  return { promise, resolve };
}

type MockDoc = Omit<Document, "startViewTransition"> & {
  startViewTransition?: (cb: () => void | Promise<void>) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

describe("runModeTransition", () => {
  const originalMatchMedia = window.matchMedia;
  const originalStartViewTransition = (document as MockDoc).startViewTransition;

  beforeEach(() => {
    delete document.documentElement.dataset.modeSwitch;
    delete document.documentElement.dataset.themeReveal;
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
    delete document.documentElement.dataset.modeSwitch;
    delete document.documentElement.dataset.themeReveal;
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
    const apply = vi.fn();

    runModeTransition(apply, "to-terminal");

    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.modeSwitch).toBeUndefined();
  });

  it("skips animation when prefers-reduced-motion is enabled", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const startViewTransition = vi.fn();
    (document as MockDoc).startViewTransition = startViewTransition;
    const apply = vi.fn();

    runModeTransition(apply, "to-browse");

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.modeSwitch).toBeUndefined();
  });

  it("sets direction, clears conflicting themeReveal, awaits async callback, and cleans up", async () => {
    const ready = createDeferred();
    const finished = createDeferred();
    const callbackDone = createDeferred();
    document.documentElement.dataset.themeReveal = "light";

    let callbackPromise: Promise<void> | void = undefined;
    (document as MockDoc).startViewTransition = vi.fn(cb => {
      callbackPromise = cb();
      return { ready: ready.promise, finished: finished.promise };
    });

    runModeTransition(() => callbackDone.promise, "to-terminal");

    expect(document.documentElement.dataset.themeReveal).toBeUndefined();
    expect(document.documentElement.dataset.modeSwitch).toBe("to-terminal");

    callbackDone.resolve();
    await callbackPromise;

    finished.resolve();
    await finished.promise;
    await Promise.resolve();
    expect(document.documentElement.dataset.modeSwitch).toBeUndefined();
  });

  it("keeps the latest direction active during overlapping mode switches", async () => {
    const firstFinished = createDeferred();
    const secondFinished = createDeferred();
    const queue = [
      { ready: Promise.resolve(), finished: firstFinished.promise },
      { ready: Promise.resolve(), finished: secondFinished.promise },
    ];

    (document as MockDoc).startViewTransition = vi.fn(cb => {
      void cb();
      const next = queue.shift();
      if (!next) throw new Error("Unexpected call");
      return next;
    });

    runModeTransition(vi.fn(), "to-terminal");
    runModeTransition(vi.fn(), "to-browse");

    firstFinished.resolve();
    await firstFinished.promise;
    await Promise.resolve();
    expect(document.documentElement.dataset.modeSwitch).toBe("to-browse");

    secondFinished.resolve();
    await secondFinished.promise;
    await Promise.resolve();
    expect(document.documentElement.dataset.modeSwitch).toBeUndefined();
  });

  it("still applies mode change and cleans up if startViewTransition throws", () => {
    (document as MockDoc).startViewTransition = vi.fn(() => {
      throw new Error("Transition error");
    });

    const apply = vi.fn();
    runModeTransition(apply, "to-terminal");

    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.modeSwitch).toBeUndefined();
  });

  it("waitForHistoryCommit resolves after popstate commits", async () => {
    let triggered = false;
    const promise = waitForHistoryCommit(() => {
      triggered = true;
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(triggered).toBe(true);
    await expect(promise).resolves.toBeUndefined();
  });
});
