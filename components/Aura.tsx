import type { AuraThemeId } from "@/lib/theme";

/**
 * A still, grainy colour field after the reference visuals: violet =
 * lavender and violet-blue light on near-black; amber = near-black falling
 * into burnt orange. Used for those swatches and,
 * full-screen, as those themes' page background. Styles: globals.css, "Aura".
 */
export function Aura({ variant, className = "" }: { variant: AuraThemeId; className?: string }) {
  return <span className={`aura aura--${variant} ${className}`} aria-hidden="true" />;
}
