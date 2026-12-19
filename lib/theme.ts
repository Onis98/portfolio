export const THEME_STORAGE_KEY = "theme";

/** Left-to-right order of the swatches in the theme panel. */
export const THEMES = [
  { id: "purple", label: "Purple" },
  { id: "slate", label: "Slate" },
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
