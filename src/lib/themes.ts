export const DEFAULT_THEME = "nocturne";
export const THEME_STORAGE_KEY = "site_theme";
export const FX_STORAGE_KEY = "site_theme_fx";

export type ThemeId = "nocturne" | "matrix" | "cyan" | "paper" | "bios" | "locker";

export type ThemeDefinition = {
  label: string;
  color: string;
};

/** Canonical theme list. Remove a theme here, then drop its CSS block. */
export const THEMES: Record<ThemeId, ThemeDefinition> = {
  nocturne: { label: "Nocturne", color: "#050608" },
  matrix: { label: "Matrix", color: "#041006" },
  cyan: { label: "Cyan Field", color: "#07141f" },
  paper: { label: "Paper", color: "#f5f1e8" },
  bios: { label: "BIOS", color: "#05070c" },
  locker: { label: "Locker", color: "#243028" },
};

/** Retired ids that returning visitors may still have in localStorage. */
export const THEME_ALIASES: Record<string, ThemeId> = {
  blueprint: "bios",
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const THEME_LIST = THEME_IDS.map((id) => ({ id, label: THEMES[id].label }));

export function resolveThemeId(value: string | null | undefined): ThemeId {
  if (!value) return DEFAULT_THEME;
  const aliased = THEME_ALIASES[value] ?? value;
  return aliased in THEMES ? (aliased as ThemeId) : DEFAULT_THEME;
}

export const THEME_BOOT = {
  defaultTheme: DEFAULT_THEME,
  storageKey: THEME_STORAGE_KEY,
  fxKey: FX_STORAGE_KEY,
  aliases: THEME_ALIASES,
  themes: THEMES,
};
