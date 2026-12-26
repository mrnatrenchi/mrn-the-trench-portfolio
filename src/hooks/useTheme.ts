"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  THEME_STORAGE_KEY,
  nextTheme,
  resolveStoredTheme,
  type ThemeMode,
} from "@/lib/themeHelpers";

let activeTheme: ThemeMode = "dark";
let initialized = false;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("dark", "light");
  root.classList.add(mode);
  root.dataset.theme = mode;
}

export function setThemeMode(mode: ThemeMode): void {
  activeTheme = mode;
  initialized = true;
  applyThemeToDocument(mode);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
  notify();
}

export function toggleThemeMode(): void {
  setThemeMode(nextTheme(activeTheme));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemeMode {
  return activeTheme;
}

function getServerSnapshot(): ThemeMode {
  return "dark";
}

export function useTheme(): {
  theme: ThemeMode;
  isLight: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
} {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (initialized) {
      applyThemeToDocument(activeTheme);
      return;
    }
    initialized = true;
    try {
      const stored = resolveStoredTheme(
        window.localStorage.getItem(THEME_STORAGE_KEY)
      );
      if (stored !== activeTheme) {
        activeTheme = stored;
        applyThemeToDocument(stored);
        notify();
      } else {
        applyThemeToDocument(activeTheme);
      }
    } catch {
      applyThemeToDocument(activeTheme);
    }
  }, []);

  return {
    theme,
    isLight: theme === "light",
    toggleTheme: toggleThemeMode,
    setTheme: setThemeMode,
  };
}
