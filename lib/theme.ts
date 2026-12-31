/** Left-to-right order of the swatches in the theme panel. */
export const THEMES = [
  { id: "purple", label: "Purple" },
  { id: "slate", label: "Slate" },
  { id: "violet", label: "Violet" },
  { id: "amber", label: "Amber" },
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

/** Themes whose swatch and page background are a reference gradient (components/Aura.tsx). */
export const AURA_THEMES = ["violet", "amber"] as const satisfies readonly ThemeId[];

export type AuraThemeId = (typeof AURA_THEMES)[number];

export function isAuraTheme(id: ThemeId): id is AuraThemeId {
  return (AURA_THEMES as readonly ThemeId[]).includes(id);
}
