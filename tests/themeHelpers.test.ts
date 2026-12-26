import { describe, expect, it } from "vitest";
import {
  THEME_STORAGE_KEY,
  nextTheme,
  resolveStoredTheme,
} from "@/lib/themeHelpers";

describe("themeHelpers dark/day mode persistence", () => {
  it("defaults cleanly to dark mode when storage is empty or invalid", () => {
    expect(THEME_STORAGE_KEY).toBe("mrn-trench-theme");
    expect(resolveStoredTheme(null)).toBe("dark");
    expect(resolveStoredTheme("")).toBe("dark");
    expect(resolveStoredTheme("sepia")).toBe("dark");
  });

  it("restores valid stored dark or light theme values", () => {
    expect(resolveStoredTheme("light")).toBe("light");
    expect(resolveStoredTheme("dark")).toBe("dark");
  });

  it("toggles cleanly between dark and light", () => {
    expect(nextTheme("dark")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
  });
});
