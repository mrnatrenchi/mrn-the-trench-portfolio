export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "mrn-trench-theme";

export function resolveStoredTheme(raw: string | null): ThemeMode {
  return raw === "light" ? "light" : "dark";
}

export function nextTheme(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}
