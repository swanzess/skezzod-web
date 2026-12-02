"use client";

/**
 * ThemeContext — explicit light/dark override on top of the existing
 * prefers-color-scheme-only system in globals.css.
 *
 * "system" (the default) changes nothing: globals.css's existing
 * `@media (prefers-color-scheme: dark)` block keeps doing exactly what it
 * already did. Choosing "light" or "dark" sets `data-theme` on <html>,
 * which globals.css gives priority over the system preference.
 *
 * The DOM attribute is applied in two places, deliberately: once by a
 * blocking inline script (see app/layout.tsx) before React ever mounts,
 * so there's no flash of the wrong theme on load; and again by setMode()
 * below for every change the user makes afterward.
 *
 * Reads localStorage through useSyncExternalStore rather than an effect +
 * setState — that's the pattern React recommends for mirroring a value
 * that lives outside React (and the one this repo's lint config enforces,
 * since effect-body setState causes an extra cascading render). It also
 * gives cross-tab sync for free: the native `storage` event fires in
 * every OTHER open tab when one tab changes the key, and setMode() directly
 * notifies this tab's own subscribers (the native event doesn't fire for
 * the tab that made the change).
 */
import {
  createContext, useContext, useCallback, useSyncExternalStore, ReactNode,
} from "react";

export type ThemeMode = "light" | "dark" | "system";

const KEY = "nerinest_theme";

type Listener = () => void;
const listeners = new Set<Listener>();

function readStored(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function getServerSnapshot(): ThemeMode {
  return "system";
}

function subscribe(onChange: Listener) {
  listeners.add(onChange);
  const handler = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener("storage", handler);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", handler);
  };
}

function applyMode(next: ThemeMode) {
  try {
    if (next === "system") {
      localStorage.removeItem(KEY);
      document.documentElement.removeAttribute("data-theme");
    } else {
      localStorage.setItem(KEY, next);
      document.documentElement.setAttribute("data-theme", next);
    }
  } catch {
    // Best-effort: the preference just won't persist across reloads.
  }
}

interface ThemeCtx {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const Ctx = createContext<ThemeCtx>({ mode: "system", setMode: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, readStored, getServerSnapshot);

  const setMode = useCallback((next: ThemeMode) => {
    applyMode(next);
    listeners.forEach((l) => l());
  }, []);

  return <Ctx.Provider value={{ mode, setMode }}>{children}</Ctx.Provider>;
}

export function useThemeMode() {
  return useContext(Ctx);
}
