import { useSyncExternalStore } from "react";

/**
 * App-wide light/dark theme. Writes `data-theme` on <html> — the design
 * system's tokens.css swaps every semantic alias under `[data-theme="dark"]`.
 * One module-level store so every page's UserMenu reads the same value, and
 * the choice survives page switches and reloads (localStorage, best-effort).
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "playbooks-theme";
const listeners = new Set<() => void>();

function readInitial(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage blocked — fall through to the system preference */
  }
  return typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

let current: Theme = readInitial();
if (typeof document !== "undefined") document.documentElement.dataset.theme = current;

export function setTheme(next: Theme) {
  if (next === current) return;
  current = next;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* non-persistent is fine */
  }
  listeners.forEach((l) => l());
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}
