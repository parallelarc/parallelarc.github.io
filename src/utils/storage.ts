/**
 * Local storage utilities for theme persistence
 */

export function getFromLS(key: string): string | undefined {
  try {
    const value = window.localStorage.getItem(key);
    return value ?? undefined;
  } catch {
    return undefined;
  }
}

export function setToLS(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Ignore when storage is unavailable. */
  }
}
